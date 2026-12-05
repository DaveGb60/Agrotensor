import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BarChart3, History as HistoryIcon, Loader2, Send, Square } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getAllProjects, getAnimalsByProject, getRecordsByProject, FarmProject } from '@/lib/db';
import { getDeviceId } from '@/lib/agroAI';
import { fetchFarmInsightHistory, fetchFarmInsightHistoryItem, type FarmInsightHistorySummary } from '@/lib/farmInsightsHistory';
import { cacheLatestInsight, readLatestInsightCache, type FarmInsightHistoryItem } from '@/lib/farmInsightsHistoryCache';
import { RichAnswer } from './RichAnswer';
import { cn } from '@/lib/utils';

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/farm-insights`;
const ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const SUGGESTIONS = [
  'Run a full project audit: inputs, outputs, costs, revenue and profit — show my strengths, money leaks and what to fix first, with tables and charts',
  'Show my monthly costs vs revenue as a chart',
  'Where am I spending the most? Give a table',
  'How are my yields trending, and how can I improve them?',
  'Give a histogram of my sale amounts',
];

interface Turn { role: 'user' | 'assistant'; content: string; error?: string }

async function buildContext(p: FarmProject) {
  const strip = (o: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o).filter(([k, v]) => v !== undefined && v !== '' && !/^(id|projectId|lockedAt|createdAt|updatedAt|isLocked)$/.test(k)));
  const ctx: Record<string, unknown> = {
    title: p.title, type: p.projectType, recordType: p.recordType, startDate: p.startDate,
    completed: p.isCompleted, details: p.details, customColumns: p.customColumns,
  };
  if (p.projectType === 'breeding') {
    const animals = await getAnimalsByProject(p.id);
    ctx.animals = animals.slice(0, 300).map((a) => strip({
      tag: a.animalId, sex: a.sex, breed: a.breed, age: a.age, birthDate: a.birthDate, health: a.healthStatus,
      status: a.currentStatus, acquisitionCost: a.acquisitionCost,
      matings: a.matingHistory.length, pregnancies: a.pregnancyHistory.map((x) => strip({ start: x.startDate, status: x.status })),
      births: a.birthRecords.map((b) => strip({ date: b.birthDate, offspring: b.offspringIds.length })),
      sales: a.saleRecords.map((s) => strip({ date: s.saleDate, price: s.price })),
      treatments: a.treatmentHistory.map((t) => strip({ date: t.date, treatment: t.treatment, cost: t.cost })),
      deaths: a.deathRecords.map((d) => strip({ date: d.deathDate, cause: d.cause })),
    }));
  } else {
    const records = await getRecordsByProject(p.id);
    ctx.recordCount = records.length;
    ctx.records = records
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-600)
      .map((r) => strip({
        date: r.date, item: r.item, produce: r.produceAmount, revenue: r.produceRevenue, comment: r.comment?.slice(0, 120),
        ...r.customFields, batchSale: r.isBatchSale || undefined, sold: r.soldQuantity,
      }));
  }
  return ctx;
}

function readCachedInsight(): FarmInsightHistoryItem | null {
  try {
    return readLatestInsightCache(localStorage, getDeviceId());
  } catch {
    return null;
  }
}

function toHistorySummary(item: FarmInsightHistoryItem): FarmInsightHistorySummary {
  const { answer: _answer, ...summary } = item;
  return summary;
}

function formatHistoryDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

export function FarmInsightsDialog({ open, onOpenChange, initialProjectId }: {
  open: boolean; onOpenChange: (o: boolean) => void; initialProjectId?: string;
}) {
  const [projects, setProjects] = useState<FarmProject[]>([]);
  const [projectId, setProjectId] = useState<string | undefined>(initialProjectId);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [historyView, setHistoryView] = useState<'chat' | 'list' | 'detail'>('chat');
  const [historyItems, setHistoryItems] = useState<FarmInsightHistorySummary[]>([]);
  const [historyItem, setHistoryItem] = useState<FarmInsightHistoryItem | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    getAllProjects().then((ps) => {
      const live = ps.filter((p) => !p.isDeleted);
      setProjects(live);
      setProjectId((cur) => cur ?? initialProjectId ?? live[0]?.id);
    });
  }, [open, initialProjectId]);

  useEffect(() => { setTurns([]); }, [projectId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [turns]);

  const openHistory = async () => {
    setHistoryView('list');
    setHistoryLoading(true);
    setHistoryError(null);
    setHistoryNotice(null);
    const cached = readCachedInsight();
    try {
      const onlineItems = await fetchFarmInsightHistory();
      const items = cached
        ? [toHistorySummary(cached), ...onlineItems.filter((item) => item.id !== cached.id)]
        : onlineItems;
      setHistoryItems(items);
    } catch (error) {
      if (cached) {
        setHistoryItems([toHistorySummary(cached)]);
        setHistoryNotice('Offline — showing your latest insight saved on this device.');
      } else {
        setHistoryItems([]);
        setHistoryError(error instanceof Error ? error.message : 'Online history is unavailable right now.');
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const openHistoryItem = async (id: string) => {
    setHistoryLoading(true);
    setHistoryError(null);
    setHistoryNotice(null);
    try {
      const item = await fetchFarmInsightHistoryItem(id);
      setHistoryItem(item);
      try {
        cacheLatestInsight(localStorage, getDeviceId(), item);
      } catch {
        // Online history remains available when local storage is unavailable.
      }
      setHistoryView('detail');
    } catch (error) {
      const cached = readCachedInsight();
      if (cached?.id === id) {
        setHistoryItem(cached);
        setHistoryView('detail');
        setHistoryNotice('Showing the latest insight saved on this device.');
      } else {
        setHistoryError(error instanceof Error ? error.message : 'This insight is unavailable right now.');
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const ask = async (q?: string) => {
    const question = (q ?? input).trim();
    const project = projects.find((p) => p.id === projectId);
    if (!question || !project || busy) return;
    if (!navigator.onLine) {
      setTurns((t) => [...t, { role: 'user', content: question }, { role: 'assistant', content: '', error: 'You are offline. Connect to the internet to analyse this project.' }]);
      return;
    }
    setInput('');
    setBusy(true);
    const history = turns.filter((t) => !t.error && t.content).map(({ role, content }) => ({ role, content }));
    setTurns((t) => [...t, { role: 'user', content: question }, { role: 'assistant', content: '' }]);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const update = (fn: (t: Turn) => Turn) => setTurns((ts) => ts.map((t, i) => (i === ts.length - 1 ? fn(t) : t)));
    try {
      const context = await buildContext(project);
      const requestId = crypto.randomUUID();
      const deviceId = getDeviceId();
      const res = await fetch(FN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
        body: JSON.stringify({
          question,
          project: context,
          history,
          deviceId,
          requestId,
          projectId: project.id,
          projectTitle: project.title,
        }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || 'Analysis is unavailable right now.');
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let full = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += dec.decode(value, { stream: true });
        const m = /\n*\[\[ERROR:(.*)\]\]$/.exec(full);
        update((t) => ({ ...t, content: m ? full.slice(0, m.index) : full, error: m?.[1] }));
      }
      const streamError = /\n*\[\[ERROR:(.*)\]\]$/.exec(full);
      if (!streamError && full.trim()) {
        const insight: FarmInsightHistoryItem = {
          id: requestId,
          device_id: deviceId,
          project_id: project.id,
          project_title: project.title,
          question,
          answer: full,
          created_at: new Date().toISOString(),
        };
        try {
          cacheLatestInsight(localStorage, deviceId, insight);
        } catch {
          // Local cache is best-effort; the saved online history is authoritative.
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') update((t) => ({ ...t, error: (e as Error).message }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const project = projects.find((p) => p.id === projectId);

  return (
    <Dialog open={open} onOpenChange={(o) => {
      if (!o) {
        abortRef.current?.abort();
        setHistoryView('chat');
        setHistoryItem(null);
      }
      onOpenChange(o);
    }}>
      <DialogContent className="max-w-3xl w-[96vw] h-[88dvh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-4 pt-4 pb-3 border-b border-border space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <DialogTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Farm Insights</DialogTitle>
              <DialogDescription>
                {historyView === 'chat' ? 'Ask about a project’s costs, yields and operations. Answers can include tables and charts.'
                  : historyView === 'list' ? 'Your saved insights, available from your online history.'
                    : 'A previously generated project insight.'}
              </DialogDescription>
            </div>
            {historyView === 'chat' ? (
              <Button variant="outline" size="sm" className="shrink-0" onClick={() => void openHistory()} disabled={busy}>
                <HistoryIcon className="mr-1.5 h-4 w-4" /> History
              </Button>
            ) : (
              <Button variant="ghost" size="sm" className="shrink-0" onClick={() => {
                if (historyView === 'detail') setHistoryView('list');
                else setHistoryView('chat');
                setHistoryError(null);
                setHistoryNotice(null);
              }}>
                <ArrowLeft className="mr-1.5 h-4 w-4" /> {historyView === 'detail' ? 'History' : 'Back'}
              </Button>
            )}
          </div>
          {historyView === 'chat' && (
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger><SelectValue placeholder={projects.length ? 'Choose a project' : 'No projects yet'} /></SelectTrigger>
              <SelectContent>
                {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}{p.isCompleted ? ' (completed)' : ''}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </DialogHeader>

        {historyView === 'list' ? (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {historyLoading && <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading history…</div>}
            {historyNotice && <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">{historyNotice}</p>}
            {historyError && <p role="alert" className="text-sm text-destructive">{historyError}</p>}
            {!historyLoading && !historyError && historyItems.length === 0 && <p className="py-4 text-sm text-muted-foreground">No saved insights yet.</p>}
            {historyItems.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                className="h-auto w-full justify-start whitespace-normal border-b border-border px-2 py-3 text-left"
                disabled={historyLoading}
                onClick={() => void openHistoryItem(item.id)}
              >
                <span className="block min-w-0 w-full">
                  <span className="flex items-start justify-between gap-3">
                    <span className="truncate text-sm font-medium">{item.project_title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatHistoryDate(item.created_at)}</span>
                  </span>
                  <span className="mt-1 block line-clamp-2 text-sm text-muted-foreground">{item.question}</span>
                </span>
              </Button>
            ))}
          </div>
        ) : historyView === 'detail' && historyItem ? (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {historyNotice && <p className="mb-4 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">{historyNotice}</p>}
            <div className="mb-5 space-y-1 border-b border-border pb-4">
              <p className="text-sm text-muted-foreground">{historyItem.project_title} · {formatHistoryDate(historyItem.created_at)}</p>
              <h2 className="text-lg font-semibold">{historyItem.question}</h2>
            </div>
            <RichAnswer text={historyItem.answer} />
          </div>
        ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {turns.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">{project ? `Try asking about “${project.title}”:` : 'Create a project first to get insights.'}</p>
              {project && (
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <Button key={s} variant="outline" size="sm" className="h-auto whitespace-normal text-left" onClick={() => ask(s)}>{s}</Button>
                  ))}
                </div>
              )}
            </div>
          )}
          {turns.map((t, i) => (
            <div key={i} className={cn('flex', t.role === 'user' ? 'justify-end' : 'justify-start')}>
              {t.role === 'user' ? (
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-4 py-2 text-sm whitespace-pre-wrap">{t.content}</div>
              ) : (
                <div className="w-full">
                  {!t.content && !t.error && <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Analysing your records…</span>}
                  {t.content && <RichAnswer text={t.content} streaming={busy && i === turns.length - 1} />}
                  {t.error && <p className="mt-2 text-sm text-destructive">{t.error}</p>}
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        )}

        {historyView === 'chat' && (
          <div className="border-t border-border p-3 flex items-end gap-2">
            <Textarea
              value={input} onChange={(e) => setInput(e.target.value)} rows={1} disabled={!project}
              placeholder="e.g. Which month had the best profit and why?"
              className="min-h-[44px] max-h-32 resize-none"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }}
            />
            {busy ? (
              <Button size="icon" variant="outline" className="h-11 w-11 shrink-0" aria-label="Stop" onClick={() => abortRef.current?.abort()}><Square className="h-4 w-4" /></Button>
            ) : (
              <Button size="icon" className="h-11 w-11 shrink-0" aria-label="Ask" disabled={!input.trim() || !project} onClick={() => void ask()}><Send className="h-4 w-4" /></Button>
            )}
          </div>
        )}
        {historyView === 'detail' && (
          <div className="border-t border-border p-3 flex justify-end">
            <Button
              disabled={!projects.some((p) => p.id === historyItem?.project_id)}
              onClick={() => {
                if (!historyItem || !projects.some((p) => p.id === historyItem.project_id)) return;
                setProjectId(historyItem.project_id);
                setTurns([]);
                setHistoryItem(null);
                setHistoryView('chat');
              }}
            >Ask a new question about this project</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
