# Modelo de dados inicial (T0.4) – só desenho, sem SQL

Status: **proposta F0, aguardando aprovação**. Decisões: ADR-0003 (inglês), ADR-0005 (offline), ADR-0008 (JSONB versionado).

## Regras comuns a toda tabela de negócio
- `id uuid` (gerado no cliente nas tabelas do modo campo, para idempotência offline).
- `organization_id uuid not null` + **RLS ativa** (`is_member(organization_id)`).
- `created_at`, `updated_at`, `created_by`; `deleted_at` (exclusão lógica) onde há sincronização ou histórico.
- Números de entrada em coluna: `numeric(14,4)`. Dinheiro só é arredondado na tela/documento.

## ERD
```mermaid
erDiagram
  profiles ||--o{ memberships : "participa"
  organizations ||--o{ memberships : "tem"
  organizations ||--o{ invitations : "convida"
  organizations ||--o{ audit_log : "registra"
  organizations ||--|| org_settings : "parâmetros"
  organizations ||--o{ subscriptions : "assina"
  plans ||--o{ subscriptions : ""
  plans ||--o{ entitlements : "limites"
  subscriptions ||--o{ billing_events : "webhooks"

  organizations ||--o{ drones : ""
  drones ||--o{ batteries : "kit"
  organizations ||--o{ generators : ""
  organizations ||--o{ vehicles : ""
  organizations ||--o{ mapping_drones : ""
  organizations ||--o{ ppe_items : "EPIs"
  organizations ||--o{ support_gear : "apoio"
  organizations ||--o{ purchase_templates : "modelos de lista"

  organizations ||--o{ clients : ""
  clients ||--o{ properties : "propriedade/talhão"

  properties ||--o{ jobs : ""
  clients ||--o{ jobs : ""
  jobs ||--|| job_inputs : "ANTES/DURANTE/APÓS (jsonb)"
  jobs ||--o{ job_drones : "drones usados (até 3)"
  drones ||--o{ job_drones : ""
  jobs ||--o{ job_purchases : "compras previsto/real"
  jobs ||--o{ job_extras : "imprevistos"
  jobs ||--o{ job_results : "snapshots de cálculo"
  jobs ||--o{ job_scenarios : "cenários salvos"
  jobs ||--o{ field_logs : "diário"
  jobs ||--o{ field_applications : "dados do app"
  jobs ||--o{ attachments : "fotos/prints"
  jobs ||--o{ quotes : "propostas v1, v2…"
  jobs ||--o| closings : "fechamento"
  closings ||--o{ reports : "final / interno"
  quotes ||--o{ public_links : ""
  reports ||--o{ public_links : ""
  quotes ||--o{ quote_acceptances : "aceite"

  organizations {
    uuid id PK
    text name
    text tax_id "CNPJ/CPF opcional"
    text state "UF"
    text[] services "spraying, mapping"
    text logo_path
    text brand_color
  }
  memberships {
    uuid organization_id FK
    uuid user_id FK
    text role "owner|admin|member"
  }
  org_settings {
    uuid organization_id PK
    jsonb data "aba Parâmetros"
    int schema_version
    jsonb example_flags "campos ainda com valor de exemplo"
  }
  drones {
    uuid id PK
    text model
    numeric purchase_price
    numeric resale_pct
    numeric life_hours
    numeric life_years
    numeric hours_per_year
    numeric tank_l
    numeric swath_m
    numeric speed_kmh
    numeric field_efficiency
    numeric ground_time_min
    jsonb extra "demais campos da aba Equipamentos"
    text source_note "fonte do preset / a confirmar"
  }
  jobs {
    uuid id PK
    uuid client_id FK
    uuid property_id FK
    text status "draft|quoted|approved|in_progress|done|closed|cancelled"
    text crop_target
    numeric area_ha
    date planned_start
    numeric adopted_price_per_ha
    numeric total_cost "cópia p/ listagem"
    numeric price_per_ha "cópia p/ listagem"
    text engine_version
  }
  job_inputs {
    uuid job_id PK
    jsonb data "antes, durante, apos"
    int schema_version
  }
  job_purchases {
    uuid id PK
    uuid job_id FK
    text name
    text category
    text basis "per_person_day|per_day|per_job"
    numeric qty
    text unit
    numeric unit_price
    bool included "Sim/Não"
    numeric actual_amount "realizado"
  }
  job_extras {
    uuid id PK
    uuid job_id FK
    date occurred_on
    text description
    text category "7 categorias da aba Imprevistos"
    text stage "before|during|after"
    numeric amount
  }
  field_logs {
    uuid id PK
    uuid job_id FK
    date day
    bool is_field_day
    bool is_travel_day
    numeric hectares
    numeric spray_flight_h
    numeric mapping_flight_h
    numeric crew_hours
    int battery_cycles
    numeric generator_diesel_l
    numeric vehicle_diesel_l
    numeric km
    text notes
    int version "conflito offline"
  }
  field_applications {
    uuid id PK
    uuid job_id FK
    date day
    text plot "talhão/gleba"
    text product
    numeric dose_per_ha
    numeric spray_l_ha
    numeric area_ha
    int flights
    numeric flight_h
    numeric height_m
    numeric speed_ms
    numeric swath_m
    numeric temp_c
    numeric humidity_pct
    numeric wind_kmh
    text notes
    text source "manual|csv"
    uuid import_batch_id
  }
  job_results {
    uuid id PK
    uuid job_id FK
    jsonb inputs_snapshot
    jsonb result
    text engine_version
  }
  quotes {
    uuid id PK
    uuid job_id FK
    int number "sequencial por empresa"
    int version
    jsonb result_snapshot "imutável, sem custos internos"
    date valid_until
    text status "draft|sent|accepted|rejected|expired"
  }
  public_links {
    uuid id PK
    text token_hash
    timestamptz expires_at
    timestamptz revoked_at
  }
```

## Observações
- `org_settings.data`, `job_inputs.data` e `drones.extra` são validados por schemas Zod em `src/domain` com versão; migração de versão roda no servidor.
- Equipamentos (`generators`, `vehicles`, `mapping_drones`, `batteries`, `ppe_items`, `support_gear`) seguem o mesmo padrão: colunas para o que aparece em listas + `extra jsonb`.
- O snapshot de documentos guarda **também as entradas** usadas, para reemitir idêntico mesmo após mudança de equipamento ou parâmetro.
- `public_links` guarda só o **hash** do token.
- `audit_log`: `actor_id`, `action`, `entity`, `entity_id`, `meta jsonb`, `ip`, `at`.
