
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "attempts": {
                  Row: {
                    "battle_result": Database["public"]['Enums']["battle_result"] | null,"challenge_id": string,"challenger_id": string,"ended_at": string | null,"group_id": string,"gym_id": string,"id": string,"kind": Database["public"]['Enums']["challenge_kind"],"local_date": string,"proof_note": string | null,"review_reason": string | null,"reviewed_at": string | null,"reviewed_by": string | null,"started_at": string,"status": Database["public"]['Enums']["attempt_status"],"submitted_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "battle_result"?: Database["public"]['Enums']["battle_result"] | null,"challenge_id": string,"challenger_id": string,"ended_at"?: string | null,"group_id": string,"gym_id": string,"id"?: string,"kind": Database["public"]['Enums']["challenge_kind"],"local_date": string,"proof_note"?: string | null,"review_reason"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"started_at"?: string,"status"?: Database["public"]['Enums']["attempt_status"],"submitted_at"?: string | null
                  }
                  Update: {
                    "battle_result"?: Database["public"]['Enums']["battle_result"] | null,"challenge_id"?: string,"challenger_id"?: string,"ended_at"?: string | null,"group_id"?: string,"gym_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["challenge_kind"],"local_date"?: string,"proof_note"?: string | null,"review_reason"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"started_at"?: string,"status"?: Database["public"]['Enums']["attempt_status"],"submitted_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "attempts_challenge_id_fkey"
      columns: ["challenge_id"]
isOneToOne: false
      referencedRelation: "challenges"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attempts_challenger_id_fkey"
      columns: ["challenger_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attempts_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attempts_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attempts_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"data": NonNullable<Json>,"entity": string | null,"entity_id": string | null,"group_id": string | null,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"data"?: NonNullable<Json>,"entity"?: string | null,"entity_id"?: string | null,"group_id"?: string | null,"id"?: never
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"data"?: NonNullable<Json>,"entity"?: string | null,"entity_id"?: string | null,"group_id"?: string | null,"id"?: never
                  }
                  Relationships: [
                    
                  ]
                },"badges": {
                  Row: {
                    "attempt_id": string,"earned_at": string,"group_id": string,"gym_id": string,"seq": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt_id": string,"earned_at"?: string,"group_id": string,"gym_id": string,"seq"?: never,"user_id": string
                  }
                  Update: {
                    "attempt_id"?: string,"earned_at"?: string,"group_id"?: string,"gym_id"?: string,"seq"?: never,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "badges_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "badges_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "badges_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "badges_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"challenges": {
                  Row: {
                    "conditions": string | null,"created_at": string,"criteria": string,"description": string,"gym_id": string,"id": string,"kind": Database["public"]['Enums']["challenge_kind"],"name": string,"proof_type": Database["public"]['Enums']["proof_type"],"rules": string | null,"status": Database["public"]['Enums']["challenge_status"],"updated_at": string,"victory_criteria": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "conditions"?: string | null,"created_at"?: string,"criteria": string,"description": string,"gym_id": string,"id"?: string,"kind": Database["public"]['Enums']["challenge_kind"],"name": string,"proof_type": Database["public"]['Enums']["proof_type"],"rules"?: string | null,"status"?: Database["public"]['Enums']["challenge_status"],"updated_at"?: string,"victory_criteria"?: string | null
                  }
                  Update: {
                    "conditions"?: string | null,"created_at"?: string,"criteria"?: string,"description"?: string,"gym_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["challenge_kind"],"name"?: string,"proof_type"?: Database["public"]['Enums']["proof_type"],"rules"?: string | null,"status"?: Database["public"]['Enums']["challenge_status"],"updated_at"?: string,"victory_criteria"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "challenges_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "actor_id": string | null,"created_at": string,"data": NonNullable<Json>,"group_id": string,"id": number,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"created_at"?: string,"data"?: NonNullable<Json>,"group_id": string,"id"?: never,"type": string
                  }
                  Update: {
                    "actor_id"?: string | null,"created_at"?: string,"data"?: NonNullable<Json>,"group_id"?: string,"id"?: never,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "events_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    }
                  ]
                },"group_members": {
                  Row: {
                    "group_id": string,"is_owner": boolean,"joined_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "group_id": string,"is_owner"?: boolean,"joined_at"?: string,"user_id": string
                  }
                  Update: {
                    "group_id"?: string,"is_owner"?: boolean,"joined_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_members_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_members_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"groups": {
                  Row: {
                    "champion_id": string | null,"created_at": string,"created_by": string,"description": string | null,"emblem": string,"finished_at": string | null,"id": string,"invite_active": boolean,"invite_code": string,"min_participants": number,"name": string,"started_at": string | null,"status": Database["public"]['Enums']["group_status"],"timezone": string
                  }
                  ComputedFields: never
                  Insert: {
                    "champion_id"?: string | null,"created_at"?: string,"created_by": string,"description"?: string | null,"emblem"?: string,"finished_at"?: string | null,"id"?: string,"invite_active"?: boolean,"invite_code": string,"min_participants"?: number,"name": string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["group_status"],"timezone"?: string
                  }
                  Update: {
                    "champion_id"?: string | null,"created_at"?: string,"created_by"?: string,"description"?: string | null,"emblem"?: string,"finished_at"?: string | null,"id"?: string,"invite_active"?: boolean,"invite_code"?: string,"min_participants"?: number,"name"?: string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["group_status"],"timezone"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "groups_champion_id_fkey"
      columns: ["champion_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "groups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"gyms": {
                  Row: {
                    "category": Database["public"]['Enums']["gym_category"],"created_at": string,"description": string | null,"emblem": string,"group_id": string,"id": string,"leader_id": string,"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": Database["public"]['Enums']["gym_category"],"created_at"?: string,"description"?: string | null,"emblem"?: string,"group_id": string,"id"?: string,"leader_id": string,"name": string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: Database["public"]['Enums']["gym_category"],"created_at"?: string,"description"?: string | null,"emblem"?: string,"group_id"?: string,"id"?: string,"leader_id"?: string,"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gyms_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gyms_leader_id_fkey"
      columns: ["leader_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string | null,"created_at": string,"group_id": string | null,"id": number,"link": string | null,"read_at": string | null,"title": string,"type": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"group_id"?: string | null,"id"?: never,"link"?: string | null,"read_at"?: string | null,"title": string,"type": string,"user_id": string
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"group_id"?: string | null,"id"?: never,"link"?: string | null,"read_at"?: string | null,"title"?: string,"type"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"post_comments": {
                  Row: {
                    "attempt_id": string,"body": string,"created_at": string,"id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt_id": string,"body": string,"created_at"?: string,"id"?: string,"user_id": string
                  }
                  Update: {
                    "attempt_id"?: string,"body"?: string,"created_at"?: string,"id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_comments_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_comments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"post_likes": {
                  Row: {
                    "attempt_id": string | null,"created_at": string,"event_id": number | null,"id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt_id"?: string | null,"created_at"?: string,"event_id"?: number | null,"id"?: string,"user_id": string
                  }
                  Update: {
                    "attempt_id"?: string | null,"created_at"?: string,"event_id"?: number | null,"id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_likes_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "attempts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_likes_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_likes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar": string | null,"created_at": string,"display_name": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar"?: string | null,"created_at"?: string,"display_name": string,"id": string
                  }
                  Update: {
                    "avatar"?: string | null,"created_at"?: string,"display_name"?: string,"id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"proofs": {
                  Row: {
                    "attempt_id": string,"created_at": string,"id": string,"mime_type": string,"size_bytes": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt_id": string,"created_at"?: string,"id"?: string,"mime_type": string,"size_bytes": number,"storage_path": string
                  }
                  Update: {
                    "attempt_id"?: string,"created_at"?: string,"id"?: string,"mime_type"?: string,"size_bytes"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proofs_attempt_id_fkey"
      columns: ["attempt_id"]
isOneToOne: false
      referencedRelation: "attempts"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "_audit":
{ Args: { "p_action": string,"p_data": Json,"p_entity": string,"p_entity_id": string,"p_group": string }; Returns: undefined
                           },
"_category_label":
{ Args: { "c": Database["public"]['Enums']["gym_category"] }; Returns: string
                           },
"_event":
{ Args: { "p_data": Json,"p_group": string,"p_type": string }; Returns: undefined
                           },
"_new_invite_code":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"_notify":
{ Args: { "p_body": string,"p_group": string,"p_link": string,"p_title": string,"p_type": string,"p_user": string }; Returns: undefined
                           },
"_post_group":
{ Args: { "p_attempt": string,"p_event": number }; Returns: string
                           },
"_remove_member":
{ Args: { "p_group": string,"p_user": string }; Returns: undefined
                           },
"_require_auth":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"_require_owner":
{ Args: { "p_group": string }; Returns: {
              "champion_id": string | null,
"created_at": string,
"created_by": string,
"description": string | null,
"emblem": string,
"finished_at": string | null,
"id": string,
"invite_active": boolean,
"invite_code": string,
"min_participants": number,
"name": string,
"started_at": string | null,
"status": Database["public"]['Enums']["group_status"],
"timezone": string
            }
                          SetofOptions: {
        from: "*"
        to: "groups"
        isOneToOne: true
        isSetofReturn: false
      } },
"abandon_attempt":
{ Args: { "p_attempt": string }; Returns: undefined
                           },
"add_comment":
{ Args: { "p_attempt": string,"p_body": string }; Returns: string
                           },
"can_upload_proof":
{ Args: { "p_name": string }; Returns: boolean
                           },
"can_view_proof":
{ Args: { "p_name": string }; Returns: boolean
                           },
"competition_readiness":
{ Args: { "p_group": string }; Returns: {
              "active_battles": number,"active_individual": number,"display_name": string,"has_gym": boolean,"user_id": string
            }[]
                           },
"create_group":
{ Args: { "p_description"?: string,"p_emblem"?: string,"p_min_participants"?: number,"p_name": string,"p_timezone"?: string }; Returns: string
                           },
"delete_challenge":
{ Args: { "p_id": string }; Returns: undefined
                           },
"delete_comment":
{ Args: { "p_id": string }; Returns: undefined
                           },
"group_by_invite":
{ Args: { "p_code": string }; Returns: {
              "already_member": boolean,"description": string,"emblem": string,"id": string,"member_count": number,"name": string,"status": Database["public"]['Enums']["group_status"]
            }[]
                           },
"group_ranking":
{ Args: { "p_group": string }; Returns: {
              "avatar": string | null,"badges": number,"display_name": string,"gym_category": Database["public"]['Enums']["gym_category"],"gym_emblem": string,"gym_id": string,"gym_name": string,"is_champion": boolean,"last_badge_at": string,"last_badge_seq": number,"total": number,"user_id": string
            }[]
                           },
"group_today":
{ Args: { "p_group": string }; Returns: string
                           },
"gym_availability":
{ Args: { "p_gym": string }; Returns: {
              "active_count": number,"kind": Database["public"]['Enums']["challenge_kind"]
            }[]
                           },
"is_member":
{ Args: { "p_group": string }; Returns: boolean
                           },
"join_group":
{ Args: { "p_code": string }; Returns: string
                           },
"leave_group":
{ Args: { "p_group": string }; Returns: undefined
                           },
"mark_notifications_read":
{ Args: { "p_ids"?: (number)[] }; Returns: undefined
                           },
"my_daily_status":
{ Args: { "p_group": string }; Returns: {
              "attempt_id": string,"next_reset": string,"today": string,"used_today": boolean
            }[]
                           },
"regenerate_invite":
{ Args: { "p_group": string }; Returns: string
                           },
"remove_member":
{ Args: { "p_group": string,"p_user": string }; Returns: undefined
                           },
"review_attempt":
{ Args: { "p_attempt": string,"p_decision": string,"p_reason"?: string }; Returns: undefined
                           },
"revoke_invite":
{ Args: { "p_group": string }; Returns: undefined
                           },
"save_challenge":
{ Args: { "p_conditions"?: string,"p_criteria": string,"p_description": string,"p_gym": string,"p_id"?: string,"p_kind": Database["public"]['Enums']["challenge_kind"],"p_name": string,"p_proof_type": Database["public"]['Enums']["proof_type"],"p_rules"?: string,"p_status": Database["public"]['Enums']["challenge_status"],"p_victory_criteria"?: string }; Returns: string
                           },
"save_gym":
{ Args: { "p_category": Database["public"]['Enums']["gym_category"],"p_description"?: string,"p_emblem"?: string,"p_group": string,"p_name"?: string }; Returns: string
                           },
"set_challenge_status":
{ Args: { "p_id": string,"p_status": Database["public"]['Enums']["challenge_status"] }; Returns: undefined
                           },
"shares_group":
{ Args: { "p_user": string }; Returns: boolean
                           },
"start_attempt":
{ Args: { "p_battle"?: string,"p_gym": string,"p_kind": Database["public"]['Enums']["challenge_kind"] }; Returns: string
                           },
"start_competition":
{ Args: { "p_group": string }; Returns: undefined
                           },
"submit_proof":
{ Args: { "p_attempt": string,"p_note"?: string,"p_paths"?: (string)[] }; Returns: undefined
                           },
"toggle_like":
{ Args: { "p_attempt"?: string,"p_event"?: number }; Returns: boolean
                           },
"update_group":
{ Args: { "p_description"?: string,"p_emblem"?: string,"p_group": string,"p_min_participants"?: number,"p_name": string,"p_timezone"?: string }; Returns: undefined
                           },
"update_profile":
{ Args: { "p_avatar": string,"p_display_name": string }; Returns: undefined
                           }
          }
          Enums: {
            "attempt_status": "in_progress"|"awaiting_review"|"approved"|"rejected"|"abandoned"|"cancelled","battle_result": "win"|"loss"|"draw"|"cancelled","challenge_kind": "individual"|"battle","challenge_status": "draft"|"active"|"inactive","group_status": "setup"|"active"|"finished","gym_category": "forca"|"velocidade"|"resistencia"|"precisao"|"intelecto"|"estrategia"|"agilidade"|"criatividade"|"habilidade"|"coragem"|"culinaria"|"musica"|"danca"|"teatro"|"humor"|"fotografia"|"estilo"|"leitura"|"memoria"|"disciplina"|"equilibrio"|"futebol"|"natacao"|"natureza"|"sorte","proof_type": "photo"|"video"|"screenshot"|"in_person"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "attempt_status": ["in_progress", "awaiting_review", "approved", "rejected", "abandoned", "cancelled"],"battle_result": ["win", "loss", "draw", "cancelled"],"challenge_kind": ["individual", "battle"],"challenge_status": ["draft", "active", "inactive"],"group_status": ["setup", "active", "finished"],"gym_category": ["forca", "velocidade", "resistencia", "precisao", "intelecto", "estrategia", "agilidade", "criatividade", "habilidade", "coragem", "culinaria", "musica", "danca", "teatro", "humor", "fotografia", "estilo", "leitura", "memoria", "disciplina", "equilibrio", "futebol", "natacao", "natureza", "sorte"],"proof_type": ["photo", "video", "screenshot", "in_person"]
          }
        }
} as const
