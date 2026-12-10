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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      league_data_versions: {
        Row: { league_id: string; version: string };
        Insert: { league_id: string; version?: string };
        Update: { league_id?: string; version?: string };
        Relationships: [];
      };
      account_premium: {
        Row: {
          expires_at: string | null
          lifetime: boolean
          trial_expires_at: string | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          expires_at?: string | null
          lifetime?: boolean
          trial_expires_at?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          expires_at?: string | null
          lifetime?: boolean
          trial_expires_at?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      albo: {
        Row: {
          league_id: string
          rows: Json
          season_key: string
          status: string
          updated_at: string
        }
        Insert: {
          league_id: string
          rows?: Json
          season_key: string
          status?: string
          updated_at?: string
        }
        Update: {
          league_id?: string
          rows?: Json
          season_key?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "albo_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          value: Json
        }
        Insert: {
          key: string
          value: Json
        }
        Update: {
          key?: string
          value?: Json
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string | null
          at: string
          changes: Json | null
          entity: string
          entity_id: string | null
          entity_label: string | null
          grp: string
          id: number
          ip: unknown
          league_id: string | null
          league_name: string | null
          source: string
          tx: number
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string | null
          at?: string
          changes?: Json | null
          entity: string
          entity_id?: string | null
          entity_label?: string | null
          grp: string
          id?: number
          ip?: unknown
          league_id?: string | null
          league_name?: string | null
          source?: string
          tx?: number
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string | null
          at?: string
          changes?: Json | null
          entity?: string
          entity_id?: string | null
          entity_label?: string | null
          grp?: string
          id?: number
          ip?: unknown
          league_id?: string | null
          league_name?: string | null
          source?: string
          tx?: number
          user_agent?: string | null
        }
        Relationships: []
      }
      feature_modes: {
        Row: {
          feature: string
          mode: string
        }
        Insert: {
          feature: string
          mode: string
        }
        Update: {
          feature?: string
          mode?: string
        }
        Relationships: []
      }
      gazzette: {
        Row: {
          file_path: string
          match_id: string
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          file_path: string
          match_id: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_path?: string
          match_id?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gazzette_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      league_admin_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          league_id: string
          requested_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id: string
          requested_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id?: string
          requested_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_admin_requests_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_creation_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          league_id: string | null
          name: string
          requester: string
          settings: Json
          status: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id?: string | null
          name: string
          requester: string
          settings?: Json
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id?: string | null
          name?: string
          requester?: string
          settings?: Json
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_creation_requests_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_invites: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          expires_at: string
          league_id: string
          revoked: boolean
          token: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          expires_at?: string
          league_id: string
          revoked?: boolean
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          expires_at?: string
          league_id?: string
          revoked?: boolean
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "league_invites_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_members: {
        Row: {
          joined_at: string
          league_id: string
          role: Database["public"]["Enums"]["league_role"]
          user_id: string
        }
        Insert: {
          joined_at?: string
          league_id: string
          role?: Database["public"]["Enums"]["league_role"]
          user_id: string
        }
        Update: {
          joined_at?: string
          league_id?: string
          role?: Database["public"]["Enums"]["league_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_members_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_player_bench: {
        Row: {
          league_id: string
          player_id: string
          removed_at: string
        }
        Insert: {
          league_id: string
          player_id: string
          removed_at?: string
        }
        Update: {
          league_id?: string
          player_id?: string
          removed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_player_bench_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_player_bench_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      league_players: {
        Row: {
          aliases: string[]
          joined_at: string
          league_id: string
          nickname: string | null
          player_id: string
        }
        Insert: {
          aliases?: string[]
          joined_at?: string
          league_id: string
          nickname?: string | null
          player_id: string
        }
        Update: {
          aliases?: string[]
          joined_at?: string
          league_id?: string
          nickname?: string | null
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_players_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          invite_code: string
          is_public: boolean
          name: string
          owner_id: string | null
          settings: Json
          slug: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          invite_code?: string
          is_public?: boolean
          name: string
          owner_id?: string | null
          settings?: Json
          slug?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          invite_code?: string
          is_public?: boolean
          name?: string
          owner_id?: string | null
          settings?: Json
          slug?: string
        }
        Relationships: []
      }
      match_editors: {
        Row: {
          league_id: string
          match_id: string
          name: string
          user_id: string | null
          written_at: string
        }
        Insert: {
          league_id: string
          match_id: string
          name: string
          user_id?: string | null
          written_at?: string
        }
        Update: {
          league_id?: string
          match_id?: string
          name?: string
          user_id?: string | null
          written_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_editors_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_editors_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_players: {
        Row: {
          assist: number
          autogol: number
          community_description: string | null
          community_title: string | null
          community_title_rule: number | null
          descrizione: string | null
          editor_rating: number | null
          goals: number
          match_id: string
          meta: number
          player_id: string
          position: number
          rating: number | null
          rigori_sbagliati: number
          team: string
          titolo: string | null
        }
        Insert: {
          assist?: number
          autogol?: number
          community_description?: string | null
          community_title?: string | null
          community_title_rule?: number | null
          descrizione?: string | null
          editor_rating?: number | null
          goals?: number
          match_id: string
          meta?: number
          player_id: string
          position?: number
          rating?: number | null
          rigori_sbagliati?: number
          team: string
          titolo?: string | null
        }
        Update: {
          assist?: number
          autogol?: number
          community_description?: string | null
          community_title?: string | null
          community_title_rule?: number | null
          descrizione?: string | null
          editor_rating?: number | null
          goals?: number
          match_id?: string
          meta?: number
          player_id?: string
          position?: number
          rating?: number | null
          rigori_sbagliati?: number
          team?: string
          titolo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_players_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      match_stamps: {
        Row: {
          match_id: string
          ratings_text_at: string | null
          result_at: string | null
        }
        Insert: {
          match_id: string
          ratings_text_at?: string | null
          result_at?: string | null
        }
        Update: {
          match_id?: string
          ratings_text_at?: string | null
          result_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_stamps_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          betting_enabled: boolean
          stats_confirmed: boolean
          goalkeeper_ids: string[]
          created_at: string
          created_by: string | null
          date: string
          id: string
          league_id: string
          notes: string | null
          place: string | null
          place_lat: number | null
          place_lng: number | null
          place_url: string | null
          play_time: string | null
          pred: number | null
          pred_rank: number | null
          ratings_skipped: boolean
          score_a: number | null
          score_b: number | null
        }
        Insert: {
          betting_enabled?: boolean
          stats_confirmed?: boolean
          goalkeeper_ids?: string[]
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          league_id: string
          notes?: string | null
          place?: string | null
          place_lat?: number | null
          place_lng?: number | null
          place_url?: string | null
          play_time?: string | null
          pred?: number | null
          pred_rank?: number | null
          ratings_skipped?: boolean
          score_a?: number | null
          score_b?: number | null
        }
        Update: {
          betting_enabled?: boolean
          stats_confirmed?: boolean
          goalkeeper_ids?: string[]
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          league_id?: string
          notes?: string | null
          place?: string | null
          place_lat?: number | null
          place_lng?: number | null
          place_url?: string | null
          play_time?: string | null
          pred?: number | null
          pred_rank?: number | null
          ratings_skipped?: boolean
          score_a?: number | null
          score_b?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          user_id: string
        }
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      player_claims: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          league_id: string
          player_id: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id: string
          player_id: string
          status?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          league_id?: string
          player_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_claims_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_claims_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_invites: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string
          league_id: string
          player_id: string
          revoked: boolean
          token: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          league_id: string
          player_id: string
          revoked?: boolean
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          league_id?: string
          player_id?: string
          revoked?: boolean
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_invites_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_invites_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_stats_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          new_roles: string[] | null
          new_stats: number[] | null
          old_roles: string[] | null
          old_stats: number[] | null
          player_id: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          new_roles?: string[] | null
          new_stats?: number[] | null
          old_roles?: string[] | null
          old_stats?: number[] | null
          player_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          new_roles?: string[] | null
          new_stats?: number[] | null
          old_roles?: string[] | null
          old_stats?: number[] | null
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_stats_history_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          photo_path: string | null
          photo_gallery: string[]
          roles: string[]
          stats: number[]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          photo_path?: string | null
          photo_gallery?: string[]
          roles?: string[]
          stats?: number[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          photo_path?: string | null
          photo_gallery?: string[]
          roles?: string[]
          stats?: number[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      private_config: {
        Row: {
          key: string
          value: string
        }
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      push_prefs: {
        Row: {
          change: boolean
          enabled: boolean
          gazzetta: boolean
          ratings: boolean
          reminder: boolean
          reminder_hour: number
          reminder_minutes: number | null
          result: boolean
          user_id: string
        }
        Insert: {
          change?: boolean
          enabled?: boolean
          gazzetta?: boolean
          ratings?: boolean
          reminder?: boolean
          reminder_hour?: number
          reminder_minutes?: number | null
          result?: boolean
          user_id: string
        }
        Update: {
          change?: boolean
          enabled?: boolean
          gazzetta?: boolean
          ratings?: boolean
          reminder?: boolean
          reminder_hour?: number
          reminder_minutes?: number | null
          result?: boolean
          user_id?: string
        }
        Relationships: []
      }
      push_program_changes: {
        Row: {
          before_state: Json
          changed_at: string
          match_id: string
          revision: string
          user_id: string
        }
        Insert: {
          before_state: Json
          changed_at?: string
          match_id: string
          revision?: string
          user_id: string
        }
        Update: {
          before_state?: Json
          changed_at?: string
          match_id?: string
          revision?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_program_changes_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      push_program_state: {
        Row: {
          match_id: string
          snapshot: Json
        }
        Insert: {
          match_id: string
          snapshot: Json
        }
        Update: {
          match_id?: string
          snapshot?: Json
        }
        Relationships: [
          {
            foreignKeyName: "push_program_state_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      push_sent: {
        Row: {
          kind: string
          match_id: string
          sent_at: string
          user_id: string
        }
        Insert: {
          kind: string
          match_id: string
          sent_at?: string
          user_id: string
        }
        Update: {
          kind?: string
          match_id?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_sent_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_ok_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_ok_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_ok_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      match_player_summaries: {
        Row: Omit<Database['public']['Tables']['match_players']['Row'], 'titolo' | 'descrizione' | 'community_title_rule'> & { has_text: boolean };
        Relationships: [];
      };

    }
    Functions: {
      player_wrap_vote_insights: {
        Args: { p_league: string; p_player: string; p_start: string; p_end: string }
        Returns: Json
      }
      community_vote_state: {
        Args: { p_match: string }
        Returns: Json
      }
      community_voting_enabled: {
        Args: { p_match: string }
        Returns: boolean
      }
      community_vote_details: {
        Args: { p_match: string }
        Returns: Json
      }
      community_vote_progress: {
        Args: { p_match: string }
        Returns: Json
      }
      enable_community_voting: {
        Args: { p_match: string }
        Returns: undefined
      }
      submit_community_votes: {
        Args: { p_match: string; p_votes: Json }
        Returns: undefined
      }
      accept_league_invite: {
        Args: {
          p_name?: string
          p_player?: string
          p_roles?: string[]
          p_stats?: number[]
          tok: string
        }
        Returns: {
          league_id: string
          league_name: string
          league_slug: string
          outcome: string
          player_id: string
          player_name: string
        }[]
      }
      accept_player_invite: {
        Args: { tok: string }
        Returns: {
          league_id: string
          league_name: string
          league_slug: string
          player_id: string
          player_name: string
        }[]
      }
      add_player_to_league: {
        Args: { p_league: string; p_player: string }
        Returns: undefined
      }
      admin_assign_owner: {
        Args: { l: string; new_owner: string }
        Returns: undefined
      }
      admin_decide_league_request: {
        Args: { p_approve: boolean; p_id: string }
        Returns: string
      }
      admin_end_premium: { Args: { p_user: string }; Returns: undefined }
      admin_extend_premium: {
        Args: { p_months: number; p_user: string }
        Returns: string
      }
      admin_grant_lifetime_premium: {
        Args: { p_user: string }
        Returns: undefined
      }
      admin_league_admins: {
        Args: { l: string }
        Returns: {
          name: string
          user_id: string
        }[]
      }
      admin_league_creation_requests: {
        Args: never
        Returns: {
          created_at: string
          email: string
          id: string
          name: string
          requester: string
          requester_name: string
          settings: Json
        }[]
      }
      admin_league_last_matches: {
        Args: never
        Returns: {
          last_match: string
          league_id: string
        }[]
      }
      admin_list_leagues: {
        Args: never
        Returns: {
          admins: string
          created_at: string
          id: string
          is_public: boolean
          last_activity: string
          matches: number
          members: number
          name: string
          owner_missing: boolean
          owner_name: string
          slug: string
        }[]
      }
      admin_list_users: {
        Args: never
        Returns: {
          created_at: string
          display_name: string
          email: string
          id: string
          last_sign_in_at: string
          leagues: string
        }[]
      }
      admin_premium_statuses: {
        Args: never
        Returns: {
          active: boolean
          expires_at: string
          lifetime: boolean
          trial: boolean
          trial_expires_at: string
          user_id: string
        }[]
      }
      admin_requests_list: {
        Args: { l: string }
        Returns: {
          created_at: string
          display_name: string
          email: string
          id: string
          requested_by_name: string
          user_id: string
        }[]
      }
      admin_set_feature_mode: {
        Args: { p_feature: string; p_mode: string }
        Returns: undefined
      }
      admin_set_setting: { Args: { k: string; v: Json }; Returns: undefined }
      audit_anonymize_user: { Args: { uid: string }; Returns: undefined }
      audit_cleanup: { Args: never; Returns: undefined }
      audit_ctx: { Args: never; Returns: Record<string, unknown> }
      audit_diff: {
        Args: { ignore: string[]; n: Json; o: Json }
        Returns: Json
      }
      audit_event: {
        Args: {
          p_action: string
          p_actor?: string
          p_changes: Json
          p_entity: string
          p_entity_id: string
          p_grp: string
          p_label: string
          p_league: string
        }
        Returns: undefined
      }
      audit_match_label: { Args: { mid: string }; Returns: string }
      audit_player_name: { Args: { pid: string }; Returns: string }
      audit_user_name: { Args: { uid: string }; Returns: string }
      bench_players:
        | {
            Args: never
            Returns: {
              linked: boolean
              matches_played: number
              name: string
              photo_path: string
              player_id: string
              roles: string[]
            }[]
          }
        | {
            Args: { p_league: string }
            Returns: {
              linked: boolean
              matches_played: number
              name: string
              photo_path: string
              player_id: string
              roles: string[]
            }[]
          }
      can_delete_player: { Args: { p: string }; Returns: boolean }
      can_edit_player: { Args: { p: string }; Returns: boolean }
      can_write_gazzetta: { Args: { l: string }; Returns: boolean }
      cancel_admin_request: { Args: { c: string }; Returns: undefined }
      claims_pending: {
        Args: { l: string }
        Returns: {
          created_at: string
          display_name: string
          email: string
          id: string
          player_id: string
          player_name: string
          user_id: string
        }[]
      }
      create_league_invite: {
        Args: { l: string; p_email: string }
        Returns: string
      }
      create_match_with_teams: {
        Args: { p_match: Json; p_team_a: string[]; p_team_b: string[] }
        Returns: string
      }
      create_match_with_formation_poll: {
        Args: { p_match: Json; p_options: Json }
        Returns: string
      }
      formation_poll_list: { Args: { p_league: string }; Returns: Json }
      formation_poll_state: { Args: { p_match: string }; Returns: Json }
      formation_poll_votes: { Args: { p_match: string }; Returns: Json }
      betting_board: { Args: { p_league: string }; Returns: Json }
      betting_admin_participation: { Args: { p_match: string }; Returns: Json }
      advanced_prediction_enabled: { Args: { p_league: string }; Returns: boolean }
      advanced_prediction_set_enabled: { Args: { p_league: string; p_enabled: boolean }; Returns: undefined }
      advanced_prediction_select: { Args: { p_assignment: string; p_selected: boolean }; Returns: undefined }
      advanced_prediction_confirm_stats: { Args: { p_match: string }; Returns: undefined }
      advanced_prediction_leaderboard: { Args: { p_league: string; p_season: string; p_kind?: string; p_limit?: number; p_offset?: number }; Returns: Json }
      advanced_prediction_my_stats: { Args: { p_league: string; p_season: string }; Returns: Json }
      advanced_prediction_admin_results: { Args: { p_match: string }; Returns: Json }
      advanced_prediction_admin_participation: { Args: { p_match: string }; Returns: Json }
      advanced_prediction_balance: { Args: { p_league: string; p_season: string }; Returns: Json }
      advanced_prediction_my_history: { Args: { p_league: string; p_season?: string | null; p_limit?: number; p_offset?: number;
        p_match?: string | null; p_category?: string | null; p_target?: string | null; p_difficulty?: string | null; p_outcome?: string | null }; Returns: Json }
      save_match_prediction: { Args: { p_match: string; p_outcome: string | null; p_score_a?: number | null; p_score_b?: number | null }; Returns: undefined }
      submit_formation_vote: { Args: { p_match: string; p_option: number }; Returns: undefined }
      close_formation_poll: { Args: { p_match: string }; Returns: undefined }
      reopen_formation_poll: { Args: { p_match: string }; Returns: undefined }
      manage_player_photo: { Args: { p_player: string; p_action: string; p_path?: string | null; p_old_path?: string | null }; Returns: string[] }
      close_community_voting: { Args: { p_match: string }; Returns: undefined }
      reopen_community_voting: { Args: { p_match: string }; Returns: undefined }
      postpone_community_voting: { Args: { p_match: string }; Returns: string }
      wallet_state: { Args: { p_league: string }; Returns: Json }
      wallet_match_receipt: { Args: { p_match: string }; Returns: Json }
      wallet_leaderboard: { Args: { p_league: string; p_season: string }; Returns: Json }
      create_player_in_league: {
        Args: { p_league: string; p_name: string }
        Returns: string
      }
      create_player_invite: { Args: { l: string; p: string }; Returns: string }
      current_season_start: { Args: never; Returns: string }
      decide_admin_request: {
        Args: { approve: boolean; c: string }
        Returns: undefined
      }
      delete_bench_player: { Args: { p_player: string }; Returns: undefined }
      delete_my_account: { Args: never; Returns: undefined }
      feature_allowed: { Args: { p_feature: string }; Returns: boolean }
      feature_visible_to_account: {
        Args: { p_feature: string }
        Returns: boolean
      }
      gazzetta_access: { Args: { p_league: string }; Returns: boolean }
      has_league_role: {
        Args: { l: string; r: Database["public"]["Enums"]["league_role"][] }
        Returns: boolean
      }
      has_premium: { Args: { p_user: string }; Returns: boolean }
      history_date_visible: { Args: { p_date: string }; Returns: boolean }
      history_season_visible: { Args: { p_season: string }; Returns: boolean }
      invite_preview: {
        Args: { tok: string }
        Returns: {
          league_name: string
          player_name: string
          status: string
        }[]
      }
      is_any_admin: { Args: never; Returns: boolean }
      is_league_admin: { Args: { l: string }; Returns: boolean }
      is_premium_league_admin: { Args: { l: string }; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      join_league: { Args: { code: string }; Returns: string }
      league_invite_players: {
        Args: { tok: string }
        Returns: {
          name: string
          player_id: string
        }[]
      }
      league_invite_preview: {
        Args: { tok: string }
        Returns: {
          league_name: string
          status: string
        }[]
      }
      league_invite_status: {
        Args: { i: Database["public"]["Tables"]["league_invites"]["Row"] }
        Returns: string
      }
      league_member_list: {
        Args: { l: string }
        Returns: {
          admin_request_id: string
          display_name: string
          email: string
          is_owner: boolean
          joined_at: string
          role: Database["public"]["Enums"]["league_role"]
          user_id: string
        }[]
      }
      league_players_status: {
        Args: { l: string }
        Returns: {
          invite_created: string
          invite_expires: string
          invite_token: string
          linked: boolean
          linked_name: string
          name: string
          player_id: string
        }[]
      }
      league_visible: { Args: { l: string }; Returns: boolean }
      log_event: {
        Args: { p_action: string; p_email?: string }
        Returns: undefined
      }
      match_league: { Args: { m: string }; Returns: string }
      merge_players: {
        Args: { drop_id: string; keep: string }
        Returns: undefined
      }
      my_feature_modes: {
        Args: never
        Returns: {
          allowed: boolean
          feature: string
          mode: string
        }[]
      }
      my_player_id: { Args: never; Returns: string }
      my_premium_status: {
        Args: never
        Returns: {
          active: boolean
          expires_at: string
          lifetime: boolean
          trial: boolean
          trial_expires_at: string
        }[]
      }
      my_push_prefs: {
        Args: never
        Returns: {
          change: boolean
          customizable: boolean
          enabled: boolean
          gazzetta: boolean
          ratings: boolean
          reminder: boolean
            reminder_hour: number
          reminder_minutes: number
          result: boolean
        }[]
      }
      norm_name: { Args: { t: string }; Returns: string }
      player_history: {
        Args: { p: string }
        Returns: {
          changed_at: string
          changed_by_name: string
          new_roles: string[]
          new_stats: number[]
          old_roles: string[]
          old_stats: number[]
        }[]
      }
      player_visible: { Args: { p: string }; Returns: boolean }
      league_linked_players: {
        Args: { l: string }
        Returns: {
          player_id: string
        }[]
      }
      players_unclaimed: {
        Args: { l: string }
        Returns: {
          name: string
          player_id: string
        }[]
      }
      propose_admin: { Args: { l: string; u: string }; Returns: string }
      publish_gazzetta: {
        Args: { p_match: string; p_path: string }
        Returns: undefined
      }
      push_due: {
        Args: { p_today?: string }
        Returns: {
          auth: string
          endpoint: string
          kind: string
          league_name: string
          league_slug: string
          match_date: string
          match_id: string
          p256dh: string
          place: string
          play_time: string
          score_a: number
          score_b: number
          team: string
          user_id: string
        }[]
      }
      push_due_at: {
        Args: { p_now: string; p_today?: string }
        Returns: {
          auth: string
          endpoint: string
          kind: string
          league_name: string
          league_slug: string
          match_date: string
          match_id: string
          p256dh: string
          place: string
          play_time: string
          score_a: number
          score_b: number
          team: string
          user_id: string
        }[]
      }
      push_events_run: { Args: never; Returns: undefined }
      push_program_snapshot: { Args: { p_match: string }; Returns: Json }
      push_public_key: { Args: never; Returns: string }
      push_reminder_run: { Args: never; Returns: undefined }
      push_reminders_due: {
        Args: { p_today?: string }
        Returns: {
          auth: string
          endpoint: string
          league_name: string
          league_slug: string
          match_id: string
          p256dh: string
          place: string
          play_time: string
          team: string
          user_id: string
        }[]
      }
      regenerate_invite_code: { Args: { l: string }; Returns: string }
      remove_member: { Args: { l: string; u: string }; Returns: undefined }
      remove_player_from_league: {
        Args: { p_league: string; p_player: string }
        Returns: boolean
      }
      remove_push_subscription: {
        Args: { p_endpoint: string }
        Returns: undefined
      }
      rename_my_player: { Args: { p_name: string }; Returns: string }
      community_vote_disagreement: { Args: { p_match: string }; Returns: Json }
      admin_rename_player: { Args: { p_player: string; p_name: string }; Returns: string }
      request_claim: { Args: { l: string; p: string }; Returns: undefined }
      request_league: {
        Args: { p_day?: number; p_format: number; p_name: string }
        Returns: string
      }
      review_claim: {
        Args: { approve: boolean; c: string }
        Returns: undefined
      }
      save_match_ratings: {
        Args: {
          p_header?: Json
          p_match: string
          p_rows: Json
          p_untouched_texts?: string[]
        }
        Returns: undefined
      }
      save_match_texts: {
        Args: { p_match: string; p_rows: Json }
        Returns: undefined
      }
      save_push_subscription: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_p256dh: string
          p_ua?: string
        }
        Returns: undefined
      }
      season_key_for_date: { Args: { p_date: string }; Returns: string }
      set_member_role: {
        Args: {
          l: string
          r: Database["public"]["Enums"]["league_role"]
          u: string
        }
        Returns: undefined
      }
      set_my_photo: { Args: { p_path: string }; Returns: undefined }
      set_push_enabled: { Args: { p_on: boolean }; Returns: undefined }
      set_push_pref: {
        Args: { p_kind: string; p_on: boolean }
        Returns: undefined
      }
      // NULL ripristina le 7; il generatore non descrive gli argomenti SQL nullable.
      set_push_reminder: { Args: { p_minutes: number | null }; Returns: undefined }
        set_push_reminder_hour: { Args: { p_hour: number }; Returns: undefined }
      set_ratings_skipped: {
        Args: { p_match: string; p_skip: boolean }
        Returns: undefined
      }
      set_ratings_skipped_many: {
        Args: { p_matches: string[]; p_skip: boolean }
        Returns: number
      }
      slugify: { Args: { t: string }; Returns: string }
      set_match_betting: { Args: { p_match: string; p_enabled: boolean }; Returns: undefined }
      transfer_league_ownership: {
        Args: { l: string; new_owner: string }
        Returns: undefined
      }
      unique_league_slug: {
        Args: { base: string; except_id?: string }
        Returns: string
      }
      unlink_player: { Args: { p: string }; Returns: undefined }
      update_planned_match: {
        Args: {
          p_date: string
          p_match: string
          p_notes: string
          p_original: Json
          p_place: string
          p_lat?: number
          p_lng?: number
          p_url?: string
          p_team_a: string[]
          p_team_b: string[]
          p_time: string
        }
        Returns: undefined
      }
    }
    Enums: {
      league_role: "admin" | "redazione" | "member"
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
      league_role: ["admin", "redazione", "member"],
    },
  },
} as const
