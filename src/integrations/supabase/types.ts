export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_active_session: {
        Row: {
          claimed_at: string
          device_id: string
          ip: string | null
          last_seen_at: string
          session_id: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          device_id: string
          ip?: string | null
          last_seen_at?: string
          session_id: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          claimed_at?: string
          device_id?: string
          ip?: string | null
          last_seen_at?: string
          session_id?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_devices: {
        Row: {
          device_id: string
          first_seen_at: string
          id: string
          ip: string | null
          label: string | null
          last_seen_at: string
          trusted: boolean
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          device_id: string
          first_seen_at?: string
          id?: string
          ip?: string | null
          label?: string | null
          last_seen_at?: string
          trusted?: boolean
          user_agent?: string | null
          user_id: string
        }
        Update: {
          device_id?: string
          first_seen_at?: string
          id?: string
          ip?: string | null
          label?: string | null
          last_seen_at?: string
          trusted?: boolean
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          created_at: string
          id: string
          preview: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          preview?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          preview?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_daily_usage: {
        Row: {
          day: string
          image_count: number
          message_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          image_count?: number
          message_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          day?: string
          image_count?: number
          message_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          attachments: NonNullable<Json>
          conversation_id: string
          created_at: string
          id: string
          role: string
          status: string
          text: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          status?: string
          text?: string
          user_id: string
        }
        Update: {
          attachments?: NonNullable<Json>
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          status?: string
          text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      cloud_backups: {
        Row: {
          cloud_id: string
          created_at: string
          id: string
          project_count: number
          record_count: number
        }
        ComputedFields: never
        Insert: {
          cloud_id: string
          created_at?: string
          id?: string
          project_count?: number
          record_count?: number
        }
        Update: {
          cloud_id?: string
          created_at?: string
          id?: string
          project_count?: number
          record_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "cloud_backups_cloud_id_fkey"
            columns: ["cloud_id"]
            isOneToOne: false
            referencedRelation: "cloud_identities"
            referencedColumns: ["id"]
          },
        ]
      }
      cloud_identities: {
        Row: {
          created_at: string
          id: string
          last_seen_at: string
          recovery_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_seen_at?: string
          recovery_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          last_seen_at?: string
          recovery_hash?: string
        }
        Relationships: []
      }
      cloud_projects: {
        Row: {
          cloud_id: string
          payload: NonNullable<Json>
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cloud_id: string
          payload: NonNullable<Json>
          project_id: string
          updated_at?: string
        }
        Update: {
          cloud_id?: string
          payload?: NonNullable<Json>
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloud_projects_cloud_id_fkey"
            columns: ["cloud_id"]
            isOneToOne: false
            referencedRelation: "cloud_identities"
            referencedColumns: ["id"]
          },
        ]
      }
      cloud_records: {
        Row: {
          cloud_id: string
          fingerprint: string
          payload: NonNullable<Json>
          project_id: string
          record_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cloud_id: string
          fingerprint: string
          payload: NonNullable<Json>
          project_id: string
          record_id: string
          updated_at?: string
        }
        Update: {
          cloud_id?: string
          fingerprint?: string
          payload?: NonNullable<Json>
          project_id?: string
          record_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloud_records_cloud_id_fkey"
            columns: ["cloud_id"]
            isOneToOne: false
            referencedRelation: "cloud_identities"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          amount_minor: number
          channel: string | null
          created_at: string
          currency: string
          donor_name: string | null
          email: string | null
          id: string
          message: string | null
          paid_at: string | null
          reference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_minor?: number
          channel?: string | null
          created_at?: string
          currency?: string
          donor_name?: string | null
          email?: string | null
          id?: string
          message?: string | null
          paid_at?: string | null
          reference: string
          status?: string
        }
        Update: {
          amount_minor?: number
          channel?: string | null
          created_at?: string
          currency?: string
          donor_name?: string | null
          email?: string | null
          id?: string
          message?: string | null
          paid_at?: string | null
          reference?: string
          status?: string
        }
        Relationships: []
      }
      farm_insight_history: {
        Row: {
          answer: string
          created_at: string
          device_id: string
          id: string
          project_id: string
          project_title: string
          question: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          device_id: string
          id?: string
          project_id: string
          project_title?: string
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          device_id?: string
          id?: string
          project_id?: string
          project_title?: string
          question?: string
        }
        Relationships: []
      }
      feed_generation_settings: {
        Row: {
          articles_per_run: number
          generation_started_at: string | null
          id: boolean
          paused: boolean
          topic_prompt: string
          updated_at: string
          updated_by: string | null
          weekly_limit: number
        }
        ComputedFields: never
        Insert: {
          articles_per_run?: number
          generation_started_at?: string | null
          id?: boolean
          paused?: boolean
          topic_prompt?: string
          updated_at?: string
          updated_by?: string | null
          weekly_limit?: number
        }
        Update: {
          articles_per_run?: number
          generation_started_at?: string | null
          id?: boolean
          paused?: boolean
          topic_prompt?: string
          updated_at?: string
          updated_by?: string | null
          weekly_limit?: number
        }
        Relationships: []
      }
      feed_job_tokens: {
        Row: {
          id: number
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          token?: string
        }
        Update: {
          id?: number
          token?: string
        }
        Relationships: []
      }
      feed_posts: {
        Row: {
          area: string
          body: string
          created_at: string
          dislikes: number
          id: string
          image_url: string
          likes: number
          links: NonNullable<Json>
          published: boolean
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          body: string
          created_at?: string
          dislikes?: number
          id?: string
          image_url: string
          likes?: number
          links?: NonNullable<Json>
          published?: boolean
          summary?: string
          title: string
        }
        Update: {
          area?: string
          body?: string
          created_at?: string
          dislikes?: number
          id?: string
          image_url?: string
          likes?: number
          links?: NonNullable<Json>
          published?: boolean
          summary?: string
          title?: string
        }
        Relationships: []
      }
      feed_reactions: {
        Row: {
          created_at: string
          device_id: string
          post_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          post_id: string
          value: number
        }
        Update: {
          created_at?: string
          device_id?: string
          post_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "feed_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          bucket_key: string
          hits: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          hits?: number
          window_start: string
        }
        Update: {
          bucket_key?: string
          hits?: number
          window_start?: string
        }
        Relationships: []
      }
      sync_shares: {
        Row: {
          claim_count: number
          created_at: string
          expires_at: string
          id: string
          project_count: number
          projects: NonNullable<Json>
          record_count: number
          records: NonNullable<Json>
          share_code: string
        }
        ComputedFields: never
        Insert: {
          claim_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          project_count?: number
          projects?: NonNullable<Json>
          record_count?: number
          records?: NonNullable<Json>
          share_code: string
        }
        Update: {
          claim_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          project_count?: number
          projects?: NonNullable<Json>
          record_count?: number
          records?: NonNullable<Json>
          share_code?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          email: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ai_consume_quota: {
        Args: {
          _image_limit?: number
          _images?: number
          _message_limit?: number
          _messages?: number
          _user_id: string
        }
        Returns: Json
      }
      check_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      claim_admin_session: {
        Args: {
          p_device_id: string
          p_ip: string
          p_session_id: string
          p_user_agent: string
        }
        Returns: string
      }
      claim_feed_generation: {
        Args: { p_stale_before: string }
        Returns: boolean
      }
      feed_react: {
        Args: { p_device: string; p_post: string; p_value: number }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_share_claim: {
        Args: { p_code: string; p_max?: number }
        Returns: number
      }
      is_any_admin: { Args: { _user_id: string }; Returns: boolean }
      is_device_trusted: { Args: { p_device_id: string }; Returns: boolean }
      revoke_admin_device: { Args: { p_device_id: string }; Returns: undefined }
      search_feed_posts: {
        Args: { p_query: string }
        Returns: {
          area: string
          body: string
          created_at: string
          dislikes: number
          id: string
          image_url: string
          likes: number
          links: Json
          summary: string
          title: string
        }[]
      }
      validate_admin_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "master" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["master", "admin"],
    },
  },
} as const
