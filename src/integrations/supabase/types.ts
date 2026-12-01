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
      agencies: {
        Row: {
          code: string | null
          commission_rate: number | null
          country: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          owner_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          commission_rate?: number | null
          country?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          commission_rate?: number | null
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          audience: string
          body: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          scope_country: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          scope_country?: string | null
          title: string
        }
        Update: {
          audience?: string
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          scope_country?: string | null
          title?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          meta: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          meta?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          meta?: Json | null
        }
        Relationships: []
      }
      bans: {
        Row: {
          ban_type: string
          banned_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ban_type?: string
          banned_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          user_id: string
        }
        Update: {
          ban_type?: string
          banned_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      coin_packages: {
        Row: {
          bonus_coins: number | null
          coins: number
          created_at: string
          id: string
          is_active: boolean
          name: string
          price_usd: number
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          bonus_coins?: number | null
          coins: number
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          price_usd: number
          sort_order?: number | null
        }
        Update: {
          bonus_coins?: number | null
          coins?: number
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          price_usd?: number
          sort_order?: number | null
        }
        Relationships: []
      }
      device_bans: {
        Row: {
          ban_type: string
          banned_by: string | null
          created_at: string
          device_fingerprint: string | null
          expires_at: string | null
          id: string
          ip_address: string | null
          is_active: boolean
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          ban_type?: string
          banned_by?: string | null
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_active?: boolean
          reason?: string | null
        }
        Update: {
          ban_type?: string
          banned_by?: string | null
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_active?: boolean
          reason?: string | null
        }
        Relationships: []
      }
      families: {
        Row: {
          avatar_url: string | null
          badge_color: string
          created_at: string
          id: string
          name: string
          owner_id: string
          tag: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          badge_color?: string
          created_at?: string
          id?: string
          name: string
          owner_id: string
          tag?: string | null
        }
        Update: {
          avatar_url?: string | null
          badge_color?: string
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          tag?: string | null
        }
        Relationships: []
      }
      family_members: {
        Row: {
          family_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          family_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_members_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      gifts: {
        Row: {
          category: string | null
          cost_coins: number
          created_at: string
          emoji: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cost_coins?: number
          created_at?: string
          emoji?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
        }
        Update: {
          category?: string | null
          cost_coins?: number
          created_at?: string
          emoji?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      hidden_identities: {
        Row: {
          alias_avatar_url: string | null
          alias_name: string | null
          created_at: string
          created_by: string | null
          hide_id: string
          id: string
          is_active: boolean
          notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alias_avatar_url?: string | null
          alias_name?: string | null
          created_at?: string
          created_by?: string | null
          hide_id: string
          id?: string
          is_active?: boolean
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          alias_avatar_url?: string | null
          alias_name?: string | null
          created_at?: string
          created_by?: string | null
          hide_id?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hosts: {
        Row: {
          agency_id: string | null
          id: string
          joined_at: string
          monthly_earnings: number | null
          monthly_target: number | null
          status: string
          tier: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          id?: string
          joined_at?: string
          monthly_earnings?: number | null
          monthly_target?: number | null
          status?: string
          tier?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_id?: string | null
          id?: string
          joined_at?: string
          monthly_earnings?: number | null
          monthly_target?: number | null
          status?: string
          tier?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hosts_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      impersonation_sessions: {
        Row: {
          actor_id: string
          ended_at: string | null
          id: string
          is_active: boolean
          reason: string | null
          started_at: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          started_at?: string
          target_user_id: string
        }
        Update: {
          actor_id?: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          reason?: string | null
          started_at?: string
          target_user_id?: string
        }
        Relationships: []
      }
      invisible_visits: {
        Row: {
          actor_id: string
          entered_at: string
          id: string
          left_at: string | null
          notes: string | null
          room_id: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          entered_at?: string
          id?: string
          left_at?: string | null
          notes?: string | null
          room_id?: string | null
          target_user_id?: string | null
        }
        Update: {
          actor_id?: string
          entered_at?: string
          id?: string
          left_at?: string | null
          notes?: string | null
          room_id?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      name_styles: {
        Row: {
          created_at: string
          created_by: string | null
          style: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          style: string
          target_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          style?: string
          target_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_official: boolean
          stealth_mode: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          is_official?: boolean
          stealth_mode?: boolean
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_official?: boolean
          stealth_mode?: boolean
        }
        Relationships: []
      }
      room_video_states: {
        Row: {
          channel_title: string | null
          is_playing: boolean
          position_seconds: number
          room_id: string
          synced_at: string
          thumbnail_url: string | null
          title: string
          updated_by: string | null
          video_id: string
        }
        ComputedFields: never
        Insert: {
          channel_title?: string | null
          is_playing?: boolean
          position_seconds?: number
          room_id: string
          synced_at?: string
          thumbnail_url?: string | null
          title: string
          updated_by?: string | null
          video_id: string
        }
        Update: {
          channel_title?: string | null
          is_playing?: boolean
          position_seconds?: number
          room_id?: string
          synced_at?: string
          thumbnail_url?: string | null
          title?: string
          updated_by?: string | null
          video_id?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          agency_id: string | null
          country: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          is_featured: boolean
          is_live: boolean
          language: string | null
          member_count: number
          name: string
          owner_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          country?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          is_live?: boolean
          language?: string | null
          member_count?: number
          name: string
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          agency_id?: string | null
          country?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          is_live?: boolean
          language?: string | null
          member_count?: number
          name?: string
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      seat_grants: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          id: string
          kind: string
          target_id: string
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          target_id: string
          tier: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          target_id?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          body: string
          created_at: string
          id: string
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          body: string
          created_at?: string
          id?: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          body?: string
          created_at?: string
          id?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount_coins: number
          amount_usd: number | null
          created_at: string
          id: string
          meta: Json | null
          reference_id: string | null
          status: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_coins?: number
          amount_usd?: number | null
          created_at?: string
          id?: string
          meta?: Json | null
          reference_id?: string | null
          status?: string
          type: string
          user_id?: string | null
        }
        Update: {
          amount_coins?: number
          amount_usd?: number | null
          created_at?: string
          id?: string
          meta?: Json | null
          reference_id?: string | null
          status?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          scope_agency_id: string | null
          scope_country: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          scope_agency_id?: string | null
          scope_country?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          scope_agency_id?: string | null
          scope_country?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_seat_grants: { Args: { _uid: string }; Returns: boolean }
      create_family: {
        Args: {
          _avatar_url: string
          _badge_color: string
          _name: string
          _tag: string
        }
        Returns: string
      }
      get_my_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          role: Database["public"]["Enums"]["app_role"]
          scope_agency_id: string
          scope_country: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_owner_like: { Args: { _uid: string }; Returns: boolean }
      is_owner_or_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: { _uid: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "owner"
        | "owner_assistant"
        | "global_team"
        | "security_team"
        | "country_manager"
        | "super_admin"
        | "bd_admin"
        | "coin_reseller"
        | "agency"
        | "host"
        | "cs_lead"
        | "cs_agent"
        | "user"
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
      app_role: [
        "owner",
        "owner_assistant",
        "global_team",
        "security_team",
        "country_manager",
        "super_admin",
        "bd_admin",
        "coin_reseller",
        "agency",
        "host",
        "cs_lead",
        "cs_agent",
        "user",
      ],
    },
  },
} as const
