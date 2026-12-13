export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      attachments: {
        Row: {
          bytes: number;
          created_at: string;
          deleted_at: string | null;
          height: number | null;
          id: string;
          job_id: string;
          kind: string;
          mime: string;
          note: string;
          organization_id: string;
          storage_path: string;
          taken_on: string;
          updated_at: string;
          uploaded_by: string | null;
          width: number | null;
        };
        ComputedFields: never;
        Insert: {
          bytes: number;
          created_at?: string;
          deleted_at?: string | null;
          height?: number | null;
          id?: string;
          job_id: string;
          kind: string;
          mime: string;
          note?: string;
          organization_id: string;
          storage_path: string;
          taken_on: string;
          updated_at?: string;
          uploaded_by?: string | null;
          width?: number | null;
        };
        Update: {
          bytes?: number;
          created_at?: string;
          deleted_at?: string | null;
          height?: number | null;
          id?: string;
          job_id?: string;
          kind?: string;
          mime?: string;
          note?: string;
          organization_id?: string;
          storage_path?: string;
          taken_on?: string;
          updated_at?: string;
          uploaded_by?: string | null;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "attachments_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "attachments_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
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
      field_applications: {
        Row: {
          area_ha: number | null;
          created_at: string;
          created_by: string | null;
          day: string;
          deleted_at: string | null;
          dose_per_ha: number | null;
          edited_at: string | null;
          flight_h: number | null;
          flights: number | null;
          height_m: number | null;
          humidity_pct: number | null;
          id: string;
          import_batch_id: string | null;
          job_id: string;
          notes: string;
          organization_id: string;
          plot: string;
          product: string;
          source: string;
          source_hash: string | null;
          speed_ms: number | null;
          spray_l_ha: number | null;
          swath_m: number | null;
          temp_c: number | null;
          updated_at: string;
          version: number;
          wind_kmh: number | null;
        };
        ComputedFields: never;
        Insert: {
          area_ha?: number | null;
          created_at?: string;
          created_by?: string | null;
          day: string;
          deleted_at?: string | null;
          dose_per_ha?: number | null;
          edited_at?: string | null;
          flight_h?: number | null;
          flights?: number | null;
          height_m?: number | null;
          humidity_pct?: number | null;
          id?: string;
          import_batch_id?: string | null;
          job_id: string;
          notes?: string;
          organization_id: string;
          plot?: string;
          product?: string;
          source?: string;
          source_hash?: string | null;
          speed_ms?: number | null;
          spray_l_ha?: number | null;
          swath_m?: number | null;
          temp_c?: number | null;
          updated_at?: string;
          version?: number;
          wind_kmh?: number | null;
        };
        Update: {
          area_ha?: number | null;
          created_at?: string;
          created_by?: string | null;
          day?: string;
          deleted_at?: string | null;
          dose_per_ha?: number | null;
          edited_at?: string | null;
          flight_h?: number | null;
          flights?: number | null;
          height_m?: number | null;
          humidity_pct?: number | null;
          id?: string;
          import_batch_id?: string | null;
          job_id?: string;
          notes?: string;
          organization_id?: string;
          plot?: string;
          product?: string;
          source?: string;
          source_hash?: string | null;
          speed_ms?: number | null;
          spray_l_ha?: number | null;
          swath_m?: number | null;
          temp_c?: number | null;
          updated_at?: string;
          version?: number;
          wind_kmh?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "field_applications_batch_fk";
            columns: ["organization_id", "import_batch_id"];
            isOneToOne: false;
            referencedRelation: "import_batches";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "field_applications_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "field_applications_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      field_logs: {
        Row: {
          battery_cycles: number;
          created_at: string;
          created_by: string | null;
          crew_hours: number;
          day: string;
          deleted_at: string | null;
          generator_diesel_l: number;
          hectares: number;
          id: string;
          is_field_day: boolean;
          is_travel_day: boolean;
          job_id: string;
          km: number;
          mapping_flight_h: number;
          notes: string;
          organization_id: string;
          spray_flight_h: number;
          updated_at: string;
          vehicle_diesel_l: number;
          version: number;
          weather: string | null;
        };
        ComputedFields: never;
        Insert: {
          battery_cycles?: number;
          created_at?: string;
          created_by?: string | null;
          crew_hours?: number;
          day: string;
          deleted_at?: string | null;
          generator_diesel_l?: number;
          hectares?: number;
          id?: string;
          is_field_day?: boolean;
          is_travel_day?: boolean;
          job_id: string;
          km?: number;
          mapping_flight_h?: number;
          notes?: string;
          organization_id: string;
          spray_flight_h?: number;
          updated_at?: string;
          vehicle_diesel_l?: number;
          version?: number;
          weather?: string | null;
        };
        Update: {
          battery_cycles?: number;
          created_at?: string;
          created_by?: string | null;
          crew_hours?: number;
          day?: string;
          deleted_at?: string | null;
          generator_diesel_l?: number;
          hectares?: number;
          id?: string;
          is_field_day?: boolean;
          is_travel_day?: boolean;
          job_id?: string;
          km?: number;
          mapping_flight_h?: number;
          notes?: string;
          organization_id?: string;
          spray_flight_h?: number;
          updated_at?: string;
          vehicle_diesel_l?: number;
          version?: number;
          weather?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "field_logs_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "field_logs_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      field_sync_ops: {
        Row: {
          applied_at: string;
          entity_id: string;
          kind: string;
          op_id: string;
          organization_id: string;
          result: NonNullable<Json>;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          applied_at?: string;
          entity_id: string;
          kind: string;
          op_id: string;
          organization_id: string;
          result: NonNullable<Json>;
          user_id?: string;
        };
        Update: {
          applied_at?: string;
          entity_id?: string;
          kind?: string;
          op_id?: string;
          organization_id?: string;
          result?: NonNullable<Json>;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "field_sync_ops_organization_id_fkey";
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
      import_batches: {
        Row: {
          created_at: string;
          created_by: string | null;
          file_name: string;
          id: string;
          job_id: string;
          mapping: NonNullable<Json>;
          organization_id: string;
          rows_duplicate: number;
          rows_imported: number;
          rows_invalid: number;
          rows_total: number;
          undone_at: string | null;
          undone_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          file_name: string;
          id?: string;
          job_id: string;
          mapping: NonNullable<Json>;
          organization_id: string;
          rows_duplicate?: number;
          rows_imported?: number;
          rows_invalid?: number;
          rows_total?: number;
          undone_at?: string | null;
          undone_by?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          file_name?: string;
          id?: string;
          job_id?: string;
          mapping?: NonNullable<Json>;
          organization_id?: string;
          rows_duplicate?: number;
          rows_imported?: number;
          rows_invalid?: number;
          rows_total?: number;
          undone_at?: string | null;
          undone_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "import_batches_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "import_batches_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      import_mappings: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          mapping: NonNullable<Json>;
          name: string;
          organization_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          mapping: NonNullable<Json>;
          name: string;
          organization_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          mapping?: NonNullable<Json>;
          name?: string;
          organization_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "import_mappings_organization_id_fkey";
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
      job_events: {
        Row: {
          actor_id: string | null;
          at: string;
          from_status: string | null;
          id: string;
          job_id: string;
          kind: string;
          note: string | null;
          organization_id: string;
          to_status: string | null;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          at?: string;
          from_status?: string | null;
          id?: string;
          job_id: string;
          kind: string;
          note?: string | null;
          organization_id: string;
          to_status?: string | null;
        };
        Update: {
          actor_id?: string | null;
          at?: string;
          from_status?: string | null;
          id?: string;
          job_id?: string;
          kind?: string;
          note?: string | null;
          organization_id?: string;
          to_status?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "job_events_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "job_events_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      job_extras: {
        Row: {
          amount: number;
          category: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          description: string;
          id: string;
          job_id: string;
          note: string;
          occurred_on: string;
          organization_id: string;
          stage: string;
          updated_at: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          category?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description: string;
          id?: string;
          job_id: string;
          note?: string;
          occurred_on: string;
          organization_id: string;
          stage: string;
          updated_at?: string;
          version?: number;
        };
        Update: {
          amount?: number;
          category?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string;
          id?: string;
          job_id?: string;
          note?: string;
          occurred_on?: string;
          organization_id?: string;
          stage?: string;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "job_extras_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "job_extras_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      job_inputs: {
        Row: {
          created_at: string;
          data: NonNullable<Json>;
          job_id: string;
          organization_id: string;
          scenarios: NonNullable<Json>;
          schema_version: number;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data: NonNullable<Json>;
          job_id: string;
          organization_id: string;
          scenarios?: NonNullable<Json>;
          schema_version?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string;
          data?: NonNullable<Json>;
          job_id?: string;
          organization_id?: string;
          scenarios?: NonNullable<Json>;
          schema_version?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "job_inputs_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "job_inputs_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      job_purchases: {
        Row: {
          actual_amount: number | null;
          basis: string;
          category: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          included: boolean;
          job_id: string;
          name: string;
          organization_id: string;
          position: number;
          quantity: number;
          unit: string;
          unit_price: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          actual_amount?: number | null;
          basis: string;
          category: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          included?: boolean;
          job_id: string;
          name: string;
          organization_id: string;
          position?: number;
          quantity: number;
          unit?: string;
          unit_price: number;
          updated_at?: string;
        };
        Update: {
          actual_amount?: number | null;
          basis?: string;
          category?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          included?: boolean;
          job_id?: string;
          name?: string;
          organization_id?: string;
          position?: number;
          quantity?: number;
          unit?: string;
          unit_price?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_purchases_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "job_purchases_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      job_results: {
        Row: {
          created_at: string;
          created_by: string | null;
          engine_version: string;
          id: string;
          inputs_snapshot: NonNullable<Json>;
          job_id: string;
          organization_id: string;
          reason: string;
          result: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          engine_version: string;
          id?: string;
          inputs_snapshot: NonNullable<Json>;
          job_id: string;
          organization_id: string;
          reason: string;
          result: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          engine_version?: string;
          id?: string;
          inputs_snapshot?: NonNullable<Json>;
          job_id?: string;
          organization_id?: string;
          reason?: string;
          result?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "job_results_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "job_results_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          adopted_price_per_ha: number | null;
          archived_at: string | null;
          area_ha: number | null;
          client_id: string | null;
          created_at: string;
          created_by: string | null;
          crop_target: string | null;
          deleted_at: string | null;
          duplicated_from: string | null;
          engine_version: string | null;
          id: string;
          organization_id: string;
          planned_start: string | null;
          price_per_ha: number | null;
          price_status: string | null;
          property_id: string | null;
          search_text: string;
          status: string;
          title: string;
          total_cost: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          adopted_price_per_ha?: number | null;
          archived_at?: string | null;
          area_ha?: number | null;
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          crop_target?: string | null;
          deleted_at?: string | null;
          duplicated_from?: string | null;
          engine_version?: string | null;
          id?: string;
          organization_id: string;
          planned_start?: string | null;
          price_per_ha?: number | null;
          price_status?: string | null;
          property_id?: string | null;
          search_text?: string;
          status?: string;
          title: string;
          total_cost?: number | null;
          updated_at?: string;
        };
        Update: {
          adopted_price_per_ha?: number | null;
          archived_at?: string | null;
          area_ha?: number | null;
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          crop_target?: string | null;
          deleted_at?: string | null;
          duplicated_from?: string | null;
          engine_version?: string | null;
          id?: string;
          organization_id?: string;
          planned_start?: string | null;
          price_per_ha?: number | null;
          price_status?: string | null;
          property_id?: string | null;
          search_text?: string;
          status?: string;
          title?: string;
          total_cost?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_client_fk";
            columns: ["organization_id", "client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "jobs_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_property_fk";
            columns: ["organization_id", "client_id", "property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["organization_id", "client_id", "id"];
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
      public_links: {
        Row: {
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          organization_id: string;
          quote_id: string;
          revoked_at: string | null;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          expires_at: string;
          id: string;
          organization_id: string;
          quote_id: string;
          revoked_at?: string | null;
          token_hash: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          organization_id?: string;
          quote_id?: string;
          revoked_at?: string | null;
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "public_links_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "public_links_quote_fk";
            columns: ["organization_id", "quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["organization_id", "id"];
          },
        ];
      };
      purchase_templates: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          is_example: boolean;
          items: NonNullable<Json>;
          name: string;
          organization_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          is_example?: boolean;
          items: NonNullable<Json>;
          name: string;
          organization_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          is_example?: boolean;
          items?: NonNullable<Json>;
          name?: string;
          organization_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_templates_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      quote_acceptances: {
        Row: {
          accepted_at: string;
          id: string;
          ip: string | null;
          name: string;
          organization_id: string;
          quote_id: string;
          tax_id: string | null;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string;
          id?: string;
          ip?: string | null;
          name: string;
          organization_id: string;
          quote_id: string;
          tax_id?: string | null;
          user_agent?: string | null;
        };
        Update: {
          accepted_at?: string;
          id?: string;
          ip?: string | null;
          name?: string;
          organization_id?: string;
          quote_id?: string;
          tax_id?: string | null;
          user_agent?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "quote_acceptances_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_acceptances_quote_fk";
            columns: ["organization_id", "quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["organization_id", "id"];
          },
        ];
      };
      quote_events: {
        Row: {
          actor_name: string | null;
          at: string;
          id: string;
          kind: string;
          message: string | null;
          organization_id: string;
          quote_id: string;
          seen_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          actor_name?: string | null;
          at?: string;
          id?: string;
          kind: string;
          message?: string | null;
          organization_id: string;
          quote_id: string;
          seen_at?: string | null;
        };
        Update: {
          actor_name?: string | null;
          at?: string;
          id?: string;
          kind?: string;
          message?: string | null;
          organization_id?: string;
          quote_id?: string;
          seen_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "quote_events_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_events_quote_fk";
            columns: ["organization_id", "quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["organization_id", "id"];
          },
        ];
      };
      quote_settings: {
        Row: {
          created_at: string;
          data: NonNullable<Json>;
          organization_id: string;
          schema_version: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data: NonNullable<Json>;
          organization_id: string;
          schema_version?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          data?: NonNullable<Json>;
          organization_id?: string;
          schema_version?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quote_settings_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: true;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      quotes: {
        Row: {
          accepted_at: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          engine_version: string | null;
          first_viewed_at: string | null;
          id: string;
          issued_at: string | null;
          issued_by: string | null;
          job_id: string;
          logo_path: string | null;
          number: number | null;
          options: NonNullable<Json>;
          organization_id: string;
          reject_reason: string | null;
          rejected_at: string | null;
          snapshot: Json | null;
          status: string;
          superseded_at: string | null;
          updated_at: string;
          valid_until: string | null;
          version: number | null;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          engine_version?: string | null;
          first_viewed_at?: string | null;
          id?: string;
          issued_at?: string | null;
          issued_by?: string | null;
          job_id: string;
          logo_path?: string | null;
          number?: number | null;
          options?: NonNullable<Json>;
          organization_id: string;
          reject_reason?: string | null;
          rejected_at?: string | null;
          snapshot?: Json | null;
          status?: string;
          superseded_at?: string | null;
          updated_at?: string;
          valid_until?: string | null;
          version?: number | null;
        };
        Update: {
          accepted_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          engine_version?: string | null;
          first_viewed_at?: string | null;
          id?: string;
          issued_at?: string | null;
          issued_by?: string | null;
          job_id?: string;
          logo_path?: string | null;
          number?: number | null;
          options?: NonNullable<Json>;
          organization_id?: string;
          reject_reason?: string | null;
          rejected_at?: string | null;
          snapshot?: Json | null;
          status?: string;
          superseded_at?: string | null;
          updated_at?: string;
          valid_until?: string | null;
          version?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "quotes_job_fk";
            columns: ["organization_id", "job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["organization_id", "id"];
          },
          {
            foreignKeyName: "quotes_organization_id_fkey";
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
      apply_field_op: { Args: { op: Json }; Returns: Json };
      change_job_status: {
        Args: {
          p_engine_version?: string;
          p_inputs?: Json;
          p_job: string;
          p_note?: string;
          p_result?: Json;
          p_to: string;
        };
        Returns: undefined;
      };
      create_job: {
        Args: {
          p_area: number;
          p_client: string;
          p_crop: string;
          p_data: Json;
          p_org: string;
          p_property: string;
          p_purchases?: Json;
          p_title: string;
        };
        Returns: string;
      };
      create_organization: {
        Args: { p_name: string; p_services: string[]; p_state: string; p_tax_id: string };
        Returns: string;
      };
      duplicate_job: { Args: { p_job: string; p_title: string }; Returns: string };
      emit_quote: {
        Args: {
          p_engine_version: string;
          p_job_inputs?: Json;
          p_job_result?: Json;
          p_link_id: string;
          p_logo_path: string;
          p_options: Json;
          p_quote: string;
          p_snapshot: Json;
          p_token_hash: string;
          p_valid_until: string;
        };
        Returns: Json;
      };
      job_purchases_token: { Args: { p_job: string }; Returns: string };
      mark_quote_rejected: { Args: { p_quote: string; p_reason: string }; Returns: undefined };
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
      public_quote_accept: {
        Args: { p_hash: string; p_ip: string; p_name: string; p_tax_id: string; p_ua: string };
        Returns: Json;
      };
      public_quote_adjust: {
        Args: { p_hash: string; p_message: string; p_name: string };
        Returns: Json;
      };
      public_quote_view: { Args: { p_hash: string; p_track?: boolean }; Returns: Json };
      rate_limit_hit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number };
        Returns: boolean;
      };
      renew_quote_link: {
        Args: { p_link_id: string; p_quote: string; p_token_hash: string };
        Returns: undefined;
      };
      revoke_my_session: { Args: { p_session_id: string }; Returns: boolean };
      revoke_quote_link: { Args: { p_quote: string }; Returns: undefined };
      save_job_purchases: {
        Args: { p_items: Json; p_job: string; p_token: string };
        Returns: string;
      };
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
