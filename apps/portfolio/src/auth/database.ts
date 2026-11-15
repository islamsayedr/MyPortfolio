import type { WorkRow, WorkFields } from '../work/types'
import type { BriefRow, SkillRow, SkillFields, HistoryRow, HistoryFields } from '../about/types'

import type { TestimonialRow, TestimonialFields } from '../testimonials/types'

export type ProfileRow = { id: string; email: string; display_name: string; created_at: string }
export type RoleRow = { user_id: string; role: 'user' | 'admin' }

export type Database = {
  public: {
    Tables: {
      testimonials: {
        Row: TestimonialRow
        Insert: TestimonialFields
        Update: Partial<TestimonialFields>
        Relationships: []
      }
      about_profile: {
        Row: BriefRow
        Insert: never
        Update: { brief?: string }
        Relationships: []
      }
      about_skills: {
        Row: SkillRow
        Insert: SkillFields
        Update: Partial<SkillFields>
        Relationships: []
      }
      about_work_history: {
        Row: HistoryRow
        Insert: HistoryFields
        Update: Partial<HistoryFields>
        Relationships: []
      }
      subscribers: {
        Row: { id: number; email: string; created_at: string }
        Insert: { email: string }
        Update: { email?: string }
        Relationships: []
      }
      work_projects: {
        Row: WorkRow
        Insert: WorkFields
        Update: Partial<WorkFields>
        Relationships: []
      }
      profiles: {
        Row: ProfileRow
        Insert: ProfileRow
        Update: { display_name?: string }
        Relationships: []
      }
      user_roles: {
        Row: RoleRow
        Insert: RoleRow
        Update: { role?: 'user' | 'admin' }
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: {
      reorder_work_projects: { Args: { page_index: number; project_ids: string[]; expected_versions: string[] }; Returns: undefined }
      set_user_role: { Args: { target_user_id: string; new_role: string }; Returns: undefined }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}
