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
      ad_drafts: {
        Row: {
          created_at: string
          cta: string | null
          daily_budget_cents: number
          destination_url: string | null
          duration_days: number
          headline: string | null
          id: string
          objective: string
          primary_text: string | null
          product_id: string | null
          restaurant_id: string
          status: string
          targeting: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta?: string | null
          daily_budget_cents?: number
          destination_url?: string | null
          duration_days?: number
          headline?: string | null
          id?: string
          objective?: string
          primary_text?: string | null
          product_id?: string | null
          restaurant_id: string
          status?: string
          targeting?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta?: string | null
          daily_budget_cents?: number
          destination_url?: string | null
          duration_days?: number
          headline?: string | null
          id?: string
          objective?: string
          primary_text?: string | null
          product_id?: string | null
          restaurant_id?: string
          status?: string
          targeting?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_drafts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_drafts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      addon_groups: {
        Row: {
          created_at: string
          id: string
          is_required: boolean | null
          max_selections: number | null
          min_selections: number | null
          name: string
          restaurant_id: string
          selection_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean | null
          max_selections?: number | null
          min_selections?: number | null
          name: string
          restaurant_id: string
          selection_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean | null
          max_selections?: number | null
          min_selections?: number | null
          name?: string
          restaurant_id?: string
          selection_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "addon_groups_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      addon_options: {
        Row: {
          addon_group_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          price: number | null
        }
        ComputedFields: never
        Insert: {
          addon_group_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          price?: number | null
        }
        Update: {
          addon_group_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "addon_options_addon_group_id_fkey"
            columns: ["addon_group_id"]
            isOneToOne: false
            referencedRelation: "addon_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          display_order: number | null
          id: string
          name: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          id?: string
          name: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          id?: string
          name?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_addresses: {
        Row: {
          address: string
          city: string
          complement: string
          created_at: string
          customer_id: string
          id: string
          neighborhood: string
          number: string
          restaurant_id: string
          state: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city?: string
          complement?: string
          created_at?: string
          customer_id: string
          id?: string
          neighborhood?: string
          number: string
          restaurant_id: string
          state?: string
        }
        Update: {
          address?: string
          city?: string
          complement?: string
          created_at?: string
          customer_id?: string
          id?: string
          neighborhood?: string
          number?: string
          restaurant_id?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_addresses_restaurant_id_customer_id_fkey"
            columns: ["restaurant_id", "customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "customer_addresses_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string
          city: string
          complement: string
          created_at: string
          id: string
          name: string
          neighborhood: string
          number: string
          phone: string
          restaurant_id: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string
          complement?: string
          created_at?: string
          id?: string
          name: string
          neighborhood?: string
          number?: string
          phone: string
          restaurant_id: string
          state?: string
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          complement?: string
          created_at?: string
          id?: string
          name?: string
          neighborhood?: string
          number?: string
          phone?: string
          restaurant_id?: string
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_checkout_sessions: {
        Row: {
          expires_at: string
          requests: number
          restaurant_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          requests?: number
          restaurant_id: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          requests?: number
          restaurant_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_checkout_sessions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_distance_quotes: {
        Row: {
          delivery_fee: number
          destination_hash: string
          distance_meters: number
          expires_at: string
          id: string
          origin_address: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          delivery_fee: number
          destination_hash: string
          distance_meters: number
          expires_at?: string
          id?: string
          origin_address: string
          restaurant_id: string
        }
        Update: {
          delivery_fee?: number
          destination_hash?: string
          distance_meters?: number
          expires_at?: string
          id?: string
          origin_address?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_distance_quotes_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_distance_settings: {
        Row: {
          delivery_fee: number
          enabled: boolean
          max_km: number
          origin_address: string
          price_bands: Json | null
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          delivery_fee: number
          enabled?: boolean
          max_km: number
          origin_address: string
          price_bands?: Json | null
          restaurant_id: string
        }
        Update: {
          delivery_fee?: number
          enabled?: boolean
          max_km?: number
          origin_address?: string
          price_bands?: Json | null
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_distance_settings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_route_request_limits: {
        Row: {
          minute_start: string
          requests: number
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          minute_start: string
          requests: number
          restaurant_id: string
        }
        Update: {
          minute_start?: string
          requests?: number
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_route_request_limits_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          created_at: string
          delivery_fee: number
          id: string
          is_active: boolean | null
          neighborhood: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_fee?: number
          id?: string
          is_active?: boolean | null
          neighborhood: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivery_fee?: number
          id?: string
          is_active?: boolean | null
          neighborhood?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_zones_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_coupons: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          min_order_value: number
          restaurant_id: string
          updated_at: string
          usage_limit: number | null
          used_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          restaurant_id: string
          updated_at?: string
          usage_limit?: number | null
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          restaurant_id?: string
          updated_at?: string
          usage_limit?: number | null
          used_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "discount_coupons_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          restaurant_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_audit_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_campaign_jobs: {
        Row: {
          account_id: string
          created_at: string
          draft_id: string
          id: string
          inflight: string | null
          lease_until: string | null
          page_id: string
          restaurant_id: string
          snapshot: NonNullable<Json>
          status: string
          steps: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          draft_id: string
          id?: string
          inflight?: string | null
          lease_until?: string | null
          page_id: string
          restaurant_id: string
          snapshot: NonNullable<Json>
          status?: string
          steps?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          draft_id?: string
          id?: string
          inflight?: string | null
          lease_until?: string | null
          page_id?: string
          restaurant_id?: string
          snapshot?: NonNullable<Json>
          status?: string
          steps?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_campaign_jobs_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "ad_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_campaign_jobs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_connections: {
        Row: {
          account_id: string | null
          assets: NonNullable<Json>
          currency: string | null
          expires_at: string | null
          meta_user_id: string
          page_id: string | null
          restaurant_id: string
          timezone_name: string | null
          token_ciphertext: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          assets?: NonNullable<Json>
          currency?: string | null
          expires_at?: string | null
          meta_user_id: string
          page_id?: string | null
          restaurant_id: string
          timezone_name?: string | null
          token_ciphertext: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          assets?: NonNullable<Json>
          currency?: string | null
          expires_at?: string | null
          meta_user_id?: string
          page_id?: string | null
          restaurant_id?: string
          timezone_name?: string | null
          token_ciphertext?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_connections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_deletion_receipts: {
        Row: {
          completed_at: string
          confirmation_code: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          confirmation_code?: string
        }
        Update: {
          completed_at?: string
          confirmation_code?: string
        }
        Relationships: []
      }
      meta_insights_cache: {
        Row: {
          fetched_at: string
          job_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          job_id: string
          result: NonNullable<Json>
        }
        Update: {
          fetched_at?: string
          job_id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "meta_insights_cache_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: true
            referencedRelation: "meta_campaign_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_oauth_states: {
        Row: {
          expires_at: string
          restaurant_id: string
          state_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          restaurant_id: string
          state_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          expires_at?: string
          restaurant_id?: string
          state_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_oauth_states_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      operating_hours: {
        Row: {
          close_time: string
          created_at: string
          day_of_week: number
          id: string
          is_active: boolean
          open_time: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          close_time?: string
          created_at?: string
          day_of_week: number
          id?: string
          is_active?: boolean
          open_time?: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          close_time?: string
          created_at?: string
          day_of_week?: number
          id?: string
          is_active?: boolean
          open_time?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operating_hours_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_access_logs: {
        Row: {
          access_type: string
          accessed_by: string | null
          created_at: string | null
          id: string
          ip_address: unknown
          order_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          access_type: string
          accessed_by?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          order_id: string
          user_agent?: string | null
        }
        Update: {
          access_type?: string
          accessed_by?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          order_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_access_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_access_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "secure_orders_view"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string | null
          change_for: number | null
          created_at: string
          customer_address_details: Json | null
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          delivery_fee: number
          discount_amount: number
          discount_mode: string
          discount_percent: number
          discount_value: number
          fulfillment_type: string | null
          id: string
          items: NonNullable<Json>
          observations: string
          order_number: number | null
          order_source: string
          payment_method: string | null
          payment_status: string
          pix_copia_cola: string | null
          pix_e2e_id: string | null
          pix_expires_at: string | null
          pix_paid_at: string | null
          pix_qrcode: string | null
          pix_txid: string | null
          refunded_at: string | null
          repasse_confirmed_at: string | null
          repasse_id_envio: string | null
          repasse_status: string | null
          restaurant_id: string
          status: string
          subtotal: number
          surcharge_amount: number
          surcharge_mode: string
          surcharge_percent: number
          surcharge_value: number
          total: number
          updated_at: string
          validapay_charge_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          change_for?: number | null
          created_at?: string
          customer_address_details?: Json | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_fee?: number
          discount_amount?: number
          discount_mode?: string
          discount_percent?: number
          discount_value?: number
          fulfillment_type?: string | null
          id?: string
          items: NonNullable<Json>
          observations?: string
          order_number?: number | null
          order_source?: string
          payment_method?: string | null
          payment_status?: string
          pix_copia_cola?: string | null
          pix_e2e_id?: string | null
          pix_expires_at?: string | null
          pix_paid_at?: string | null
          pix_qrcode?: string | null
          pix_txid?: string | null
          refunded_at?: string | null
          repasse_confirmed_at?: string | null
          repasse_id_envio?: string | null
          repasse_status?: string | null
          restaurant_id: string
          status?: string
          subtotal?: number
          surcharge_amount?: number
          surcharge_mode?: string
          surcharge_percent?: number
          surcharge_value?: number
          total?: number
          updated_at?: string
          validapay_charge_id?: string | null
        }
        Update: {
          address?: string | null
          change_for?: number | null
          created_at?: string
          customer_address_details?: Json | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_fee?: number
          discount_amount?: number
          discount_mode?: string
          discount_percent?: number
          discount_value?: number
          fulfillment_type?: string | null
          id?: string
          items?: NonNullable<Json>
          observations?: string
          order_number?: number | null
          order_source?: string
          payment_method?: string | null
          payment_status?: string
          pix_copia_cola?: string | null
          pix_e2e_id?: string | null
          pix_expires_at?: string | null
          pix_paid_at?: string | null
          pix_qrcode?: string | null
          pix_txid?: string | null
          refunded_at?: string | null
          repasse_confirmed_at?: string | null
          repasse_id_envio?: string | null
          repasse_status?: string | null
          restaurant_id?: string
          status?: string
          subtotal?: number
          surcharge_amount?: number
          surcharge_mode?: string
          surcharge_percent?: number
          surcharge_value?: number
          total?: number
          updated_at?: string
          validapay_charge_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_gateway_settings: {
        Row: {
          auto_withdrawal_enabled: boolean
          created_at: string
          environment: string
          fee_per_sale: number
          id: string
          master_pix_key: string | null
          minimum_withdrawal: number
          provider: string
          release_delay_hours: number
          updated_at: string
          webhook_url: string | null
          withdrawal_fee: number
        }
        ComputedFields: never
        Insert: {
          auto_withdrawal_enabled?: boolean
          created_at?: string
          environment?: string
          fee_per_sale?: number
          id?: string
          master_pix_key?: string | null
          minimum_withdrawal?: number
          provider?: string
          release_delay_hours?: number
          updated_at?: string
          webhook_url?: string | null
          withdrawal_fee?: number
        }
        Update: {
          auto_withdrawal_enabled?: boolean
          created_at?: string
          environment?: string
          fee_per_sale?: number
          id?: string
          master_pix_key?: string | null
          minimum_withdrawal?: number
          provider?: string
          release_delay_hours?: number
          updated_at?: string
          webhook_url?: string | null
          withdrawal_fee?: number
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          method_type: string
          pix_key: string | null
          pix_online_enabled: boolean
          restaurant_id: string
          restaurant_pix_key: string | null
          restaurant_pix_key_holder_document: string | null
          restaurant_pix_key_holder_name: string | null
          restaurant_pix_key_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          method_type: string
          pix_key?: string | null
          pix_online_enabled?: boolean
          restaurant_id: string
          restaurant_pix_key?: string | null
          restaurant_pix_key_holder_document?: string | null
          restaurant_pix_key_holder_name?: string | null
          restaurant_pix_key_type?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          method_type?: string
          pix_key?: string | null
          pix_online_enabled?: boolean
          restaurant_id?: string
          restaurant_pix_key?: string | null
          restaurant_pix_key_holder_document?: string | null
          restaurant_pix_key_holder_name?: string | null
          restaurant_pix_key_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      pix_transactions: {
        Row: {
          amount: number
          created_at: string
          destination_pix_key: string | null
          destination_pix_key_type: string | null
          efi_e2e_id: string | null
          efi_endtoend: string | null
          efi_txid: string | null
          error_message: string | null
          id: string
          order_id: string
          raw_payload: Json | null
          restaurant_id: string
          status: string
          transaction_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          destination_pix_key?: string | null
          destination_pix_key_type?: string | null
          efi_e2e_id?: string | null
          efi_endtoend?: string | null
          efi_txid?: string | null
          error_message?: string | null
          id?: string
          order_id: string
          raw_payload?: Json | null
          restaurant_id: string
          status?: string
          transaction_type: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          destination_pix_key?: string | null
          destination_pix_key_type?: string | null
          efi_e2e_id?: string | null
          efi_endtoend?: string | null
          efi_txid?: string | null
          error_message?: string | null
          id?: string
          order_id?: string
          raw_payload?: Json | null
          restaurant_id?: string
          status?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pix_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pix_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "secure_orders_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pix_transactions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_subscription_payments: {
        Row: {
          amount: number
          created_at: string
          expires_at: string | null
          id: string
          paid_at: string | null
          pix_code: string | null
          plan: string
          provider_id: string | null
          qr_image: string | null
          recorded_by: string | null
          restaurant_id: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at?: string | null
          id?: string
          paid_at?: string | null
          pix_code?: string | null
          plan: string
          provider_id?: string | null
          qr_image?: string | null
          recorded_by?: string | null
          restaurant_id?: string | null
          source: string
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          paid_at?: string | null
          pix_code?: string | null
          plan?: string
          provider_id?: string | null
          qr_image?: string | null
          recorded_by?: string | null
          restaurant_id?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_subscription_payments_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_subscriptions: {
        Row: {
          manual_status: string | null
          paid_until: string | null
          plan: string | null
          restaurant_id: string
          trial_until: string
        }
        ComputedFields: never
        Insert: {
          manual_status?: string | null
          paid_until?: string | null
          plan?: string | null
          restaurant_id: string
          trial_until?: string
        }
        Update: {
          manual_status?: string | null
          paid_until?: string | null
          plan?: string | null
          restaurant_id?: string
          trial_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_subscriptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_addon_groups: {
        Row: {
          addon_group_id: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          addon_group_id: string
          id?: string
          product_id: string
        }
        Update: {
          addon_group_id?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_addon_groups_addon_group_id_fkey"
            columns: ["addon_group_id"]
            isOneToOne: false
            referencedRelation: "addon_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_addon_groups_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          name: string
          previous_price: number | null
          price: number
          restaurant_id: string
          starting_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          name: string
          previous_price?: number | null
          price: number
          restaurant_id: string
          starting_price?: number | null
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          name?: string
          previous_price?: number | null
          price?: number
          restaurant_id?: string
          starting_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      refund_transactions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          order_id: string
          raw_payload: Json | null
          reason: string | null
          reason_code: string | null
          restaurant_id: string
          status: string
          validapay_refund_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          order_id: string
          raw_payload?: Json | null
          reason?: string | null
          reason_code?: string | null
          restaurant_id: string
          status?: string
          validapay_refund_id?: string | null
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          order_id?: string
          raw_payload?: Json | null
          reason?: string | null
          reason_code?: string | null
          restaurant_id?: string
          status?: string
          validapay_refund_id?: string | null
        }
        Relationships: []
      }
      restaurants: {
        Row: {
          banner_url: string | null
          created_at: string
          delivery_enabled: boolean | null
          id: string
          is_blocked: boolean | null
          is_open: boolean | null
          logo_url: string | null
          monthly_revenue: number | null
          name: string
          pickup_enabled: boolean | null
          responsible_name: string | null
          revenue_block_exempt_until: string | null
          slug: string
          tax_id: string | null
          updated_at: string
          user_id: string
          validapay_subaccount_id: string | null
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          created_at?: string
          delivery_enabled?: boolean | null
          id?: string
          is_blocked?: boolean | null
          is_open?: boolean | null
          logo_url?: string | null
          monthly_revenue?: number | null
          name: string
          pickup_enabled?: boolean | null
          responsible_name?: string | null
          revenue_block_exempt_until?: string | null
          slug: string
          tax_id?: string | null
          updated_at?: string
          user_id: string
          validapay_subaccount_id?: string | null
          whatsapp: string
        }
        Update: {
          banner_url?: string | null
          created_at?: string
          delivery_enabled?: boolean | null
          id?: string
          is_blocked?: boolean | null
          is_open?: boolean | null
          logo_url?: string | null
          monthly_revenue?: number | null
          name?: string
          pickup_enabled?: boolean | null
          responsible_name?: string | null
          revenue_block_exempt_until?: string | null
          slug?: string
          tax_id?: string | null
          updated_at?: string
          user_id?: string
          validapay_subaccount_id?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      super_admin_users: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      validapay_subaccounts: {
        Row: {
          account_type: string
          approved_at: string | null
          branch: string | null
          created_at: string
          form_id: string | null
          holder_document: string
          holder_email: string | null
          holder_name: string
          holder_phone: string | null
          id: string
          ispb: string | null
          raw_request: Json | null
          raw_response: Json | null
          rejection_reason: string | null
          restaurant_id: string
          status: string
          subaccount_id: string | null
          subaccount_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          approved_at?: string | null
          branch?: string | null
          created_at?: string
          form_id?: string | null
          holder_document: string
          holder_email?: string | null
          holder_name: string
          holder_phone?: string | null
          id?: string
          ispb?: string | null
          raw_request?: Json | null
          raw_response?: Json | null
          rejection_reason?: string | null
          restaurant_id: string
          status?: string
          subaccount_id?: string | null
          subaccount_number?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string
          approved_at?: string | null
          branch?: string | null
          created_at?: string
          form_id?: string | null
          holder_document?: string
          holder_email?: string | null
          holder_name?: string
          holder_phone?: string | null
          id?: string
          ispb?: string | null
          raw_request?: Json | null
          raw_response?: Json | null
          rejection_reason?: string | null
          restaurant_id?: string
          status?: string
          subaccount_id?: string | null
          subaccount_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "validapay_subaccounts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number | null
          created_at: string
          customer_name: string | null
          description: string | null
          fee: number
          id: string
          metadata: Json | null
          net_amount: number
          order_id: string | null
          refund_id: string | null
          restaurant_id: string
          status: string
          transaction_type: string
          wallet_id: string
          withdrawal_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after?: number | null
          created_at?: string
          customer_name?: string | null
          description?: string | null
          fee?: number
          id?: string
          metadata?: Json | null
          net_amount: number
          order_id?: string | null
          refund_id?: string | null
          restaurant_id: string
          status?: string
          transaction_type: string
          wallet_id: string
          withdrawal_id?: string | null
        }
        Update: {
          amount?: number
          balance_after?: number | null
          created_at?: string
          customer_name?: string | null
          description?: string | null
          fee?: number
          id?: string
          metadata?: Json | null
          net_amount?: number
          order_id?: string | null
          refund_id?: string | null
          restaurant_id?: string
          status?: string
          transaction_type?: string
          wallet_id?: string
          withdrawal_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          available_balance: number
          created_at: string
          id: string
          pending_balance: number
          restaurant_id: string
          sales_count: number
          total_fees: number
          total_received: number
          total_refunded: number
          total_withdrawn: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_balance?: number
          created_at?: string
          id?: string
          pending_balance?: number
          restaurant_id: string
          sales_count?: number
          total_fees?: number
          total_received?: number
          total_refunded?: number
          total_withdrawn?: number
          updated_at?: string
        }
        Update: {
          available_balance?: number
          created_at?: string
          id?: string
          pending_balance?: number
          restaurant_id?: string
          sales_count?: number
          total_fees?: number
          total_received?: number
          total_refunded?: number
          total_withdrawn?: number
          updated_at?: string
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string
          error_message: string | null
          event_id: string | null
          event_type: string | null
          headers: Json | null
          id: string
          payload: NonNullable<Json>
          processed: boolean
          processed_at: string | null
          provider: string
          signature_valid: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_id?: string | null
          event_type?: string | null
          headers?: Json | null
          id?: string
          payload: NonNullable<Json>
          processed?: boolean
          processed_at?: string | null
          provider?: string
          signature_valid?: boolean | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_id?: string | null
          event_type?: string | null
          headers?: Json | null
          id?: string
          payload?: NonNullable<Json>
          processed?: boolean
          processed_at?: string | null
          provider?: string
          signature_valid?: boolean | null
        }
        Relationships: []
      }
      whatsapp_campaign_opt_outs: {
        Row: {
          created_at: string
          phone: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          phone: string
          restaurant_id: string
        }
        Update: {
          created_at?: string
          phone?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_campaign_opt_outs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_campaign_recipients: {
        Row: {
          campaign_id: string
          claimed_at: string | null
          customer_id: string | null
          id: number
          name: string
          phone: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          claimed_at?: string | null
          customer_id?: string | null
          id?: never
          name: string
          phone: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          claimed_at?: string | null
          customer_id?: string | null
          id?: never
          name?: string
          phone?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_recipients_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_campaigns: {
        Row: {
          created_at: string
          id: string
          media: string | null
          media_type: string | null
          message: string
          restaurant_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          media?: string | null
          media_type?: string | null
          message: string
          restaurant_id: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          media?: string | null
          media_type?: string | null
          message?: string
          restaurant_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_campaigns_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_robot_contacts: {
        Row: {
          last_auto_reply_at: string | null
          last_inbound_at: string | null
          last_inbound_event_key: string | null
          phone: string
          profile_name: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          last_auto_reply_at?: string | null
          last_inbound_at?: string | null
          last_inbound_event_key?: string | null
          phone: string
          profile_name?: string
          restaurant_id: string
        }
        Update: {
          last_auto_reply_at?: string | null
          last_inbound_at?: string | null
          last_inbound_event_key?: string | null
          phone?: string
          profile_name?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_robot_contacts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_robot_settings"
            referencedColumns: ["restaurant_id"]
          },
        ]
      }
      whatsapp_robot_outbox: {
        Row: {
          attempts: number
          available_at: string
          created_at: string
          customer_name: string | null
          event_key: string | null
          id: number
          message: string | null
          order_label: string | null
          order_status: string | null
          phone: string
          restaurant_id: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          available_at?: string
          created_at?: string
          customer_name?: string | null
          event_key?: string | null
          id?: never
          message?: string | null
          order_label?: string | null
          order_status?: string | null
          phone: string
          restaurant_id: string
          sent_at?: string | null
        }
        Update: {
          attempts?: number
          available_at?: string
          created_at?: string
          customer_name?: string | null
          event_key?: string | null
          id?: never
          message?: string | null
          order_label?: string | null
          order_status?: string | null
          phone?: string
          restaurant_id?: string
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_robot_outbox_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_robot_settings"
            referencedColumns: ["restaurant_id"]
          },
        ]
      }
      whatsapp_robot_settings: {
        Row: {
          bot_name: string
          connected: boolean
          keyword_rules: NonNullable<Json>
          notify_orders: boolean
          reply_mode: string
          restaurant_id: string
          webhook_token: string
        }
        ComputedFields: never
        Insert: {
          bot_name?: string
          connected?: boolean
          keyword_rules?: NonNullable<Json>
          notify_orders?: boolean
          reply_mode?: string
          restaurant_id: string
          webhook_token?: string
        }
        Update: {
          bot_name?: string
          connected?: boolean
          keyword_rules?: NonNullable<Json>
          notify_orders?: boolean
          reply_mode?: string
          restaurant_id?: string
          webhook_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_robot_settings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_robot_worker: {
        Row: {
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          token?: string
        }
        Update: {
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          created_at: string
          error_message: string | null
          fee: number
          gross_amount: number
          holder_document: string | null
          holder_name: string | null
          id: string
          net_amount: number
          pix_key: string
          pix_key_type: string
          processed_at: string | null
          restaurant_id: string
          status: string
          updated_at: string
          user_id: string | null
          validapay_withdrawal_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          fee?: number
          gross_amount: number
          holder_document?: string | null
          holder_name?: string | null
          id?: string
          net_amount: number
          pix_key: string
          pix_key_type: string
          processed_at?: string | null
          restaurant_id: string
          status?: string
          updated_at?: string
          user_id?: string | null
          validapay_withdrawal_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          fee?: number
          gross_amount?: number
          holder_document?: string | null
          holder_name?: string | null
          id?: string
          net_amount?: number
          pix_key?: string
          pix_key_type?: string
          processed_at?: string | null
          restaurant_id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          validapay_withdrawal_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      secure_orders_view: {
        Row: {
          address: string | null
          change_for: number | null
          created_at: string | null
          customer_name: string | null
          customer_phone: string | null
          delivery_fee: number | null
          discount_amount: number | null
          fulfillment_type: string | null
          id: string | null
          items: Json | null
          observations: string | null
          order_number: number | null
          order_source: string | null
          payment_method: string | null
          payment_status: string | null
          pix_expires_at: string | null
          pix_paid_at: string | null
          pix_txid: string | null
          repasse_confirmed_at: string | null
          repasse_id_envio: string | null
          repasse_status: string | null
          restaurant_id: string | null
          status: string | null
          subtotal: number | null
          surcharge_amount: number | null
          total: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          change_for?: number | null
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_fee?: number | null
          discount_amount?: number | null
          fulfillment_type?: string | null
          id?: string | null
          items?: Json | null
          observations?: string | null
          order_number?: number | null
          order_source?: string | null
          payment_method?: string | null
          payment_status?: string | null
          pix_expires_at?: string | null
          pix_paid_at?: string | null
          pix_txid?: string | null
          repasse_confirmed_at?: string | null
          repasse_id_envio?: string | null
          repasse_status?: string | null
          restaurant_id?: string | null
          status?: string | null
          subtotal?: number | null
          surcharge_amount?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          change_for?: number | null
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_fee?: number | null
          discount_amount?: number | null
          fulfillment_type?: string | null
          id?: string | null
          items?: Json | null
          observations?: string | null
          order_number?: number | null
          order_source?: string | null
          payment_method?: string | null
          payment_status?: string | null
          pix_expires_at?: string | null
          pix_paid_at?: string | null
          pix_txid?: string | null
          repasse_confirmed_at?: string | null
          repasse_id_envio?: string | null
          repasse_status?: string | null
          restaurant_id?: string | null
          status?: string | null
          subtotal?: number | null
          surcharge_amount?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_list_pix_transactions: {
        Args: {
          _dir?: string
          _document?: string
          _from?: string
          _limit?: number
          _max_amount?: number
          _min_amount?: number
          _offset?: number
          _payer?: string
          _restaurant_id?: string
          _sort?: string
          _status?: string
          _to?: string
        }
        Returns: {
          amount: number
          created_at: string
          customer_document: string
          customer_name: string
          id: string
          paid_at: string
          payment_status: string
          pix_txid: string
          restaurant_id: string
          restaurant_name: string
          total_count: number
        }[]
      }
      admin_mark_restaurant_paid: {
        Args: { for_time?: string; restaurant_id: string }
        Returns: string
      }
      admin_pix_financial_summary: {
        Args: { _from?: string; _restaurant_id?: string; _to?: string }
        Returns: Json
      }
      admin_set_restaurant_block: {
        Args: {
          exempt_until?: string
          restaurant_id: string
          set_blocked: boolean
        }
        Returns: boolean
      }
      anonymize_old_orders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      call_whatsapp_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      check_restaurant_open_status: {
        Args: { check_time?: string; restaurant_id_param: string }
        Returns: boolean
      }
      check_revenue_limits: {
        Args: { target_time?: string; tz?: string }
        Returns: number
      }
      claim_whatsapp_outbox: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts: number
          available_at: string
          created_at: string
          customer_name: string | null
          event_key: string | null
          id: number
          message: string | null
          order_label: string | null
          order_status: string | null
          phone: string
          restaurant_id: string
          sent_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "whatsapp_robot_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      create_customer_offline_order: {
        Args: {
          _address: string
          _delivery_fee: number
          _details: Json
          _items: Json
          _name: string
          _payment_method: string
          _phone: string
          _restaurant_id: string
          _subtotal: number
          _total: number
        }
        Returns: string
      }
      create_customer_order: {
        Args: {
          _address: string
          _delivery_fee: number
          _details: Json
          _items: Json
          _name: string
          _phone: string
          _restaurant_id: string
          _subtotal: number
          _total: number
        }
        Returns: string
      }
      create_manual_counter_order: {
        Args: { _items: Json; _payment_method: string; _restaurant_id: string }
        Returns: string
      }
      create_manual_order: {
        Args: {
          _address: string
          _customer_id: string
          _delivery_fee: number
          _details: Json
          _items: Json
          _name: string
          _payment_method: string
          _phone: string
          _restaurant_id: string
        }
        Returns: string
      }
      create_manual_sale: {
        Args: {
          _address: string
          _change_for?: number
          _customer_id: string
          _delivery_fee: number
          _details: Json
          _discount_percent?: number
          _fulfillment: string
          _items: Json
          _observations?: string
          _payment_method: string
          _restaurant_id: string
          _source?: string
          _surcharge_percent?: number
        }
        Returns: string
      }
      create_manual_sale_adjusted: {
        Args: {
          _address: string
          _change_for?: number
          _customer_id: string
          _delivery_fee: number
          _details: Json
          _discount_mode?: string
          _discount_value?: number
          _fulfillment: string
          _items: Json
          _observations?: string
          _payment_method: string
          _restaurant_id: string
          _source?: string
          _surcharge_mode?: string
          _surcharge_value?: number
        }
        Returns: string
      }
      create_public_order: {
        Args: {
          _address: string
          _customer_name: string
          _customer_phone: string
          _delivery_fee: number
          _items: Json
          _payment_method: string
          _payment_status: string
          _restaurant_id: string
          _status: string
          _subtotal: number
          _total: number
        }
        Returns: string
      }
      crm_customers: {
        Args: {
          _last_from?: string
          _last_to?: string
          _page?: number
          _registered_from?: string
          _registered_to?: string
          _restaurant_id: string
          _search?: string
          _sort?: string
        }
        Returns: {
          address: string
          complement: string
          created_at: string
          first_order: string
          id: string
          last_order: string
          name: string
          neighborhood: string
          number: string
          phone: string
          purchases: number
          total_count: number
          total_spent: number
        }[]
      }
      crm_overview: {
        Args: { _restaurant_id: string }
        Returns: {
          customer_count: number
          purchase_count: number
          total_spent: number
        }[]
      }
      delivery_fee_for_distance: {
        Args: {
          _meters: number
          _origin_address: string
          _restaurant_id: string
        }
        Returns: number
      }
      delivery_uses_distance: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      distance_band_fee: {
        Args: {
          meters: number
          settings: Omit<
            Database["public"]["Tables"]["delivery_distance_settings"]["Row"],
            Database["public"]["Tables"]["delivery_distance_settings"]["ComputedFields"]
          >
        }
        Returns: number
      }
      enqueue_whatsapp_conversation_reply: {
        Args: {
          _event_key: string
          _phone: string
          _profile_name: string
          _received_at: string
          _reply: string
          _restaurant_id: string
          _welcome: string
        }
        Returns: boolean
      }
      enqueue_whatsapp_reply: {
        Args: {
          _cooldown: boolean
          _event_key: string
          _message: string
          _phone: string
          _profile_name: string
          _restaurant_id: string
        }
        Returns: boolean
      }
      generate_unique_slug: {
        Args: { restaurant_name: string }
        Returns: string
      }
      get_available_for_withdrawal: {
        Args: { _restaurant_id: string }
        Returns: number
      }
      get_monthly_revenue: {
        Args: { restaurant_id_param: string; target_time?: string; tz?: string }
        Returns: number
      }
      get_public_payment_methods: {
        Args: { _restaurant_id: string }
        Returns: {
          has_online_pix: boolean
          id: string
          is_active: boolean
          method_type: string
          pix_key: string
          pix_online_enabled: boolean
        }[]
      }
      get_public_restaurant_by_slug: {
        Args: { slug_input: string }
        Returns: {
          banner_url: string
          delivery_enabled: boolean
          id: string
          is_open: boolean
          logo_url: string
          name: string
          pickup_enabled: boolean
          slug: string
          whatsapp: string
        }[]
      }
      get_restaurants_with_emails: {
        Args: Record<PropertyKey, never>
        Returns: {
          banner_url: string
          created_at: string
          id: string
          is_blocked: boolean
          is_open: boolean
          logo_url: string
          monthly_orders: number
          monthly_revenue: number
          name: string
          responsible_name: string
          revenue_block_exempt_until: string
          slug: string
          tax_id: string
          total_revenue: number
          user_email: string
          whatsapp: string
        }[]
      }
      is_super_admin: { Args: { check_user_id?: string }; Returns: boolean }
      mask_customer_data: {
        Args: {
          customer_name: string
          customer_phone: string
          is_owner?: boolean
        }
        Returns: Json
      }
      meta_claim_job: {
        Args: { _id: string; _store: string }
        Returns: {
          account_id: string
          created_at: string
          draft_id: string
          id: string
          inflight: string | null
          lease_until: string | null
          page_id: string
          restaurant_id: string
          snapshot: NonNullable<Json>
          status: string
          steps: NonNullable<Json>
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "meta_campaign_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      meta_consume_oauth_state: {
        Args: { _hash: string }
        Returns: {
          expires_at: string
          restaurant_id: string
          state_hash: string
          used_at: string | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "meta_oauth_states"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      normalize_customer_phone: { Args: { value: string }; Returns: string }
      platform_access_state: {
        Args: {
          _blocked: boolean
          _paid: string
          _status: string
          _trial: string
        }
        Returns: string
      }
      platform_admin_adjust: {
        Args: {
          _actor: string
          _amount: number
          _due: string
          _id: string
          _plan: string
          _status: string
          _store: string
        }
        Returns: undefined
      }
      platform_confirm_subscription_pix: {
        Args: { _amount: number; _provider: string }
        Returns: boolean
      }
      platform_reserve_subscription_pix: {
        Args: { _plan: string; _store: string }
        Returns: Json
      }
      platform_subscription_allows_orders: {
        Args: { _restaurant: string }
        Returns: boolean
      }
      platform_subscription_report: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reorder_menu_categories: {
        Args: {
          _ordered: string[]
          _previous: string[]
          _restaurant_id: string
        }
        Returns: undefined
      }
      reserve_delivery_checkout_request: {
        Args: { _restaurant_id: string; _token_hash: string }
        Returns: boolean
      }
      reserve_delivery_route_request: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      restaurant_accepts_orders: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      restaurant_menu_is_public: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      update_monthly_revenues: {
        Args: { target_time?: string; tz?: string }
        Returns: number
      }
      update_restaurants_open_status: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      user_owns_order_restaurant: {
        Args: { order_id: string }
        Returns: boolean
      }
      valid_delivery_price_bands: { Args: { bands: Json }; Returns: boolean }
      whatsapp_campaign_claim: {
        Args: { _store: string }
        Returns: {
          campaign_id: string
          customer_id: string
          id: number
          media_type: string
          message: string
          name: string
          phone: string
          restaurant_id: string
        }[]
      }
      whatsapp_campaign_contacts: {
        Args: {
          _page: number
          _search: string
          _segment: string
          _store: string
        }
        Returns: {
          id: string
          last_order: string
          name: string
          phone: string
          segment: string
          total_count: number
        }[]
      }
      whatsapp_campaign_history: {
        Args: { _page: number; _store: string }
        Returns: {
          created_at: string
          failed: number
          has_image: boolean
          id: string
          message: string
          pending: number
          sent: number
          skipped: number
          title: string
          total_count: number
          unknown: number
        }[]
      }
      whatsapp_campaign_recent: {
        Args: { _phone: string; _store: string }
        Returns: boolean
      }
      whatsapp_campaign_start: {
        Args: {
          _contacts: string[]
          _id: string
          _media: string
          _media_type: string
          _message: string
          _store: string
          _title: string
        }
        Returns: string
      }
      whatsapp_campaign_wake: { Args: { _store: string }; Returns: boolean }
      whatsapp_dispatch_token_valid: {
        Args: { _token: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
