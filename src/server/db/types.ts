export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          at: string;
          entity: string | null;
          entity_id: string | null;
          id: number;
          ip: unknown;
          meta: NonNullable<Json>;
          organization_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: never;
          ip?: unknown;
          meta?: NonNullable<Json>;
          organization_id?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: never;
          ip?: unknown;
          meta?: NonNullable<Json>;
          organization_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      batteries: {
        Row: {
          created_at: string;
          created_by: string | null;
          cycle_use_pct: number;
          cycles_per_year: number;
          drone_id: string;
          example_fields: string[];
          extra: NonNullable<Json>;
          id: string;
          life_years: number;
          organization_id: string;
          price: number;
          quantity: number;
          rated_cycles: number;
          source_note: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          cycle_use_pct: number;
          cycles_per_year: number;
          drone_id: string;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          id?: string;
          life_years: number;
          organization_id: string;
          price: number;
          quantity: number;
          rated_cycles: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          cycle_use_pct?: number;
          cycles_per_year?: number;
          drone_id?: string;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          id?: string;
          life_years?: number;
          organization_id?: string;
          price?: number;
          quantity?: number;
          rated_cycles?: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "batteries_drone_fk";
            columns: ["organization_id", "drone_id"];
            isOneToOne: false;
            referencedRelation: "drones";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "batteries_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          city: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          email: string | null;
          id: string;
          name: string;
          notes: string | null;
          organization_id: string;
          phone: string | null;
          search_name: string;
          state: string | null;
          tax_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          city?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          email?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          organization_id: string;
          phone?: string | null;
          search_name?: string;
          state?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Update: {
          city?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          email?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          organization_id?: string;
          phone?: string | null;
          search_name?: string;
          state?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clients_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      drones: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          extra: NonNullable<Json>;
          field_efficiency: number;
          ground_time_min: number;
          hours_per_year: number;
          id: string;
          life_hours: number;
          life_years: number;
          name: string;
          organization_id: string;
          preset_key: string | null;
          purchase_price: number;
          resale_pct: number;
          slot: number;
          source_note: string | null;
          speed_kmh: number;
          swath_m: number;
          tank_l: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          field_efficiency: number;
          ground_time_min: number;
          hours_per_year: number;
          id?: string;
          life_hours: number;
          life_years: number;
          name: string;
          organization_id: string;
          preset_key?: string | null;
          purchase_price: number;
          resale_pct: number;
          slot: number;
          source_note?: string | null;
          speed_kmh: number;
          swath_m: number;
          tank_l: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          field_efficiency?: number;
          ground_time_min?: number;
          hours_per_year?: number;
          id?: string;
          life_hours?: number;
          life_years?: number;
          name?: string;
          organization_id?: string;
          preset_key?: string | null;
          purchase_price?: number;
          resale_pct?: number;
          slot?: number;
          source_note?: string | null;
          speed_kmh?: number;
          swath_m?: number;
          tank_l?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "drones_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      generators: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          extra: NonNullable<Json>;
          hours_per_year: number;
          id: string;
          life_hours: number;
          life_years: number;
          name: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          hours_per_year: number;
          id?: string;
          life_hours: number;
          life_years: number;
          name?: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          hours_per_year?: number;
          id?: string;
          life_hours?: number;
          life_years?: number;
          name?: string;
          organization_id?: string;
          purchase_price?: number;
          resale_pct?: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "generators_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      invitations: {
        Row: {
          accepted_at: string | null;
          accepted_by: string | null;
          created_at: string;
          email: string;
          expires_at: string;
          id: string;
          invited_by: string | null;
          organization_id: string;
          revoked_at: string | null;
          role: Database["public"]["Enums"]["org_role"];
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          created_at?: string;
          email: string;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          organization_id: string;
          revoked_at?: string | null;
          role?: Database["public"]["Enums"]["org_role"];
          token_hash: string;
        };
        Update: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          created_at?: string;
          email?: string;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          organization_id?: string;
          revoked_at?: string | null;
          role?: Database["public"]["Enums"]["org_role"];
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invitations_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_acceptances: {
        Row: {
          accepted_at: string;
          document: string;
          id: number;
          ip: unknown;
          user_id: string;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string;
          document: string;
          id?: never;
          ip?: unknown;
          user_id: string;
          version: string;
        };
        Update: {
          accepted_at?: string;
          document?: string;
          id?: never;
          ip?: unknown;
          user_id?: string;
          version?: string;
        };
        Relationships: [];
      };
      mapping_drones: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          extra: NonNullable<Json>;
          flight_hours_per_year: number;
          id: string;
          life_hours: number;
          life_years: number;
          name: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          flight_hours_per_year: number;
          id?: string;
          life_hours: number;
          life_years: number;
          name: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          flight_hours_per_year?: number;
          id?: string;
          life_hours?: number;
          life_years?: number;
          name?: string;
          organization_id?: string;
          purchase_price?: number;
          resale_pct?: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mapping_drones_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      memberships: {
        Row: {
          created_at: string;
          organization_id: string;
          role: Database["public"]["Enums"]["org_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          organization_id: string;
          role?: Database["public"]["Enums"]["org_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          organization_id?: string;
          role?: Database["public"]["Enums"]["org_role"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      org_settings: {
        Row: {
          created_at: string;
          data: NonNullable<Json>;
          example_flags: NonNullable<Json>;
          no_generator: boolean;
          no_mapping_drone: boolean;
          organization_id: string;
          schema_version: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data: NonNullable<Json>;
          example_flags?: NonNullable<Json>;
          no_generator?: boolean;
          no_mapping_drone?: boolean;
          organization_id: string;
          schema_version?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          data?: NonNullable<Json>;
          example_flags?: NonNullable<Json>;
          no_generator?: boolean;
          no_mapping_drone?: boolean;
          organization_id?: string;
          schema_version?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_settings_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: true;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      organizations: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          logo_path: string | null;
          name: string;
          services: string[];
          state: string;
          tax_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          logo_path?: string | null;
          name: string;
          services: string[];
          state: string;
          tax_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          logo_path?: string | null;
          name?: string;
          services?: string[];
          state?: string;
          tax_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      ppe_items: {
        Row: {
          buy_for_job: boolean;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          id: string;
          life_days: number;
          name: string;
          organization_id: string;
          price: number;
          quantity_per_person: number;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          buy_for_job?: boolean;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          id?: string;
          life_days: number;
          name: string;
          organization_id: string;
          price: number;
          quantity_per_person: number;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          buy_for_job?: boolean;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          id?: string;
          life_days?: number;
          name?: string;
          organization_id?: string;
          price?: number;
          quantity_per_person?: number;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ppe_items_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      properties: {
        Row: {
          area_ha: number | null;
          city: string | null;
          client_id: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          latitude: number | null;
          longitude: number | null;
          name: string;
          notes: string | null;
          organization_id: string;
          state: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          area_ha?: number | null;
          city?: string | null;
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          name: string;
          notes?: string | null;
          organization_id: string;
          state?: string | null;
          updated_at?: string;
        };
        Update: {
          area_ha?: number | null;
          city?: string | null;
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          name?: string;
          notes?: string | null;
          organization_id?: string;
          state?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "properties_client_fk";
            columns: ["organization_id", "client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "properties_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      support_gear: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          id: string;
          life_years: number;
          maintenance_per_year: number;
          name: string;
          organization_id: string;
          price: number;
          resale_pct: number;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          id?: string;
          life_years: number;
          maintenance_per_year: number;
          name: string;
          organization_id: string;
          price: number;
          resale_pct: number;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          id?: string;
          life_years?: number;
          maintenance_per_year?: number;
          name?: string;
          organization_id?: string;
          price?: number;
          resale_pct?: number;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "support_gear_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      vehicles: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          example_fields: string[];
          extra: NonNullable<Json>;
          id: string;
          km_per_l: number;
          km_per_year: number;
          life_km: number;
          life_years: number;
          name: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          id?: string;
          km_per_l: number;
          km_per_year: number;
          life_km: number;
          life_years: number;
          name?: string;
          organization_id: string;
          purchase_price: number;
          resale_pct: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          example_fields?: string[];
          extra?: NonNullable<Json>;
          id?: string;
          km_per_l?: number;
          km_per_year?: number;
          life_km?: number;
          life_years?: number;
          name?: string;
          organization_id?: string;
          purchase_price?: number;
          resale_pct?: number;
          source_note?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vehicles_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_invitation: { Args: { p_token: string }; Returns: string };
      create_organization: {
        Args: { p_name: string; p_services: string[]; p_state: string; p_tax_id: string };
        Returns: string;
      };
      my_sessions: {
        Args: Record<PropertyKey, never>;
        Returns: {
          created_at: string;
          id: string;
          ip: string;
          updated_at: string;
          user_agent: string;
        }[];
      };
      organization_members: {
        Args: { p_org: string };
        Returns: {
          email: string;
          full_name: string;
          joined_at: string;
          role: Database["public"]["Enums"]["org_role"];
          user_id: string;
        }[];
      };
      rate_limit_hit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number };
        Returns: boolean;
      };
      revoke_my_session: { Args: { p_session_id: string }; Returns: boolean };
    };
    Enums: {
      org_role: "owner" | "admin" | "member";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      org_role: ["owner", "admin", "member"],
    },
  },
} as const;
