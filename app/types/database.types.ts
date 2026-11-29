export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRoleCode =
  | 'student'
  | 'teacher'
  | 'head_teacher'
  | 'admin'
  | 'super_admin'
export type ConsultationSessionType = 'karir' | 'pendidikan' | 'curhat'
export type ConsultationStatus =
  | 'active'
  | 'ai_draft'
  | 'pending_bk'
  | 'verified_bk'
  | 'bk_takeover'
  | 'completed'
export type ConsultationUrgency = 'low' | 'medium' | 'high'
export type ConsultationTopicCategory =
  | 'karir'
  | 'pendidikan'
  | 'emosional'
  | 'akademik'
export type ConsultationMessageRole = 'user' | 'assistant' | 'guru_bk'
export type MessageVerificationStatus = 'unverified' | 'verified' | 'corrected'
export type BkDecisionType =
  | 'verify_ai'
  | 'correct_advice'
  | 'takeover'
  | 'close'

export interface Database {
  public: {
    Tables: {
      roles: {
        Row: {
          id: string
          code: string
          name: string
          description: string | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          code: string
          name: string
          description?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          code?: string
          name?: string
          description?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          id: string
          full_name: string | null
          username: string | null
          birth_date: string | null
          auth_provider: string | null
          role_id: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id: string
          full_name?: string | null
          username?: string | null
          birth_date?: string | null
          auth_provider?: string | null
          role_id?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          full_name?: string | null
          username?: string | null
          birth_date?: string | null
          auth_provider?: string | null
          role_id?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'users_role_id_fkey'
            columns: ['role_id']
            referencedRelation: 'roles'
            referencedColumns: ['id']
          },
        ]
      }
      skill_categories: {
        Row: {
          id: string
          name: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          name: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: []
      }
      skills: {
        Row: {
          id: string
          name: string
          category_id: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          name: string
          category_id: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          category_id?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'skills_category_id_fkey'
            columns: ['category_id']
            referencedRelation: 'skill_categories'
            referencedColumns: ['id']
          },
        ]
      }
      user_skills: {
        Row: {
          id: string
          user_id: string
          skill_id: string
          proficiency_level: string | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          skill_id: string
          proficiency_level?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          skill_id?: string
          proficiency_level?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'user_skills_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'user_skills_skill_id_fkey'
            columns: ['skill_id']
            referencedRelation: 'skills'
            referencedColumns: ['id']
          },
        ]
      }
      institutions: {
        Row: {
          id: string
          name: string
          type: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          name: string
          type: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          type?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: []
      }
      user_educations: {
        Row: {
          id: string
          user_id: string
          institution_id: string
          major: string
          start_year: number
          end_year: number | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          institution_id: string
          major: string
          start_year: number
          end_year?: number | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          institution_id?: string
          major?: string
          start_year?: number
          end_year?: number | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'user_educations_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'user_educations_institution_id_fkey'
            columns: ['institution_id']
            referencedRelation: 'institutions'
            referencedColumns: ['id']
          },
        ]
      }
      career_consultations: {
        Row: {
          id: string
          user_id: string
          title: string
          status: string
          session_type: string
          assigned_bk_id: string | null
          urgency: string
          topic_category: string | null
          ai_summary: Json | null
          ai_suggested_action: string | null
          is_ai_paused: boolean
          escalated_at: string | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          status?: string
          session_type?: string
          assigned_bk_id?: string | null
          urgency?: string
          topic_category?: string | null
          ai_summary?: Json | null
          ai_suggested_action?: string | null
          is_ai_paused?: boolean
          escalated_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          status?: string
          session_type?: string
          assigned_bk_id?: string | null
          urgency?: string
          topic_category?: string | null
          ai_summary?: Json | null
          ai_suggested_action?: string | null
          is_ai_paused?: boolean
          escalated_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'career_consultations_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'career_consultations_assigned_bk_id_fkey'
            columns: ['assigned_bk_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      consultation_messages: {
        Row: {
          id: string
          consultation_id: string
          role: string
          content: string
          sender_id: string | null
          is_temporary_advice: boolean
          verification_status: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          consultation_id: string
          role: string
          content: string
          sender_id?: string | null
          is_temporary_advice?: boolean
          verification_status?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          consultation_id?: string
          role?: string
          content?: string
          sender_id?: string | null
          is_temporary_advice?: boolean
          verification_status?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'consultation_messages_consultation_id_fkey'
            columns: ['consultation_id']
            referencedRelation: 'career_consultations'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'consultation_messages_sender_id_fkey'
            columns: ['sender_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      bk_decisions: {
        Row: {
          id: string
          consultation_id: string
          bk_user_id: string
          decision_type: string
          priority_override: string | null
          category_tag: string | null
          official_note: string | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          consultation_id: string
          bk_user_id: string
          decision_type: string
          priority_override?: string | null
          category_tag?: string | null
          official_note?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          consultation_id?: string
          bk_user_id?: string
          decision_type?: string
          priority_override?: string | null
          category_tag?: string | null
          official_note?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'bk_decisions_consultation_id_fkey'
            columns: ['consultation_id']
            referencedRelation: 'career_consultations'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'bk_decisions_bk_user_id_fkey'
            columns: ['bk_user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      interview_simulations: {
        Row: {
          id: string
          user_id: string
          target_role: string
          difficulty: string
          final_score: number | null
          ai_feedback: Json | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          target_role: string
          difficulty?: string
          final_score?: number | null
          ai_feedback?: Json | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          target_role?: string
          difficulty?: string
          final_score?: number | null
          ai_feedback?: Json | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'interview_simulations_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      interview_messages: {
        Row: {
          id: string
          interview_id: string
          role: string
          content: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          interview_id: string
          role: string
          content: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          interview_id?: string
          role?: string
          content?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'interview_messages_interview_id_fkey'
            columns: ['interview_id']
            referencedRelation: 'interview_simulations'
            referencedColumns: ['id']
          },
        ]
      }
      result_interview: {
        Row: {
          id: string
          interview_id: string
          user_id: string
          overall_score: number
          summary_feedback: string
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          interview_id: string
          user_id: string
          overall_score: number
          summary_feedback: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          interview_id?: string
          user_id?: string
          overall_score?: number
          summary_feedback?: string
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'result_interview_interview_id_fkey'
            columns: ['interview_id']
            referencedRelation: 'interview_simulations'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'result_interview_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      detail_result_interview: {
        Row: {
          id: string
          result_interview_id: string
          question_text: string
          user_answer: string
          score: number
          specific_feedback: string | null
          created_by: string | null
          created_at: string
          updated_by: string | null
          updated_at: string | null
          deleted_by: string | null
          deleted_at: string | null
        }
        Insert: {
          id?: string
          result_interview_id: string
          question_text: string
          user_answer: string
          score: number
          specific_feedback?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Update: {
          id?: string
          result_interview_id?: string
          question_text?: string
          user_answer?: string
          score?: number
          specific_feedback?: string | null
          created_by?: string | null
          created_at?: string
          updated_by?: string | null
          updated_at?: string | null
          deleted_by?: string | null
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'detail_result_interview_result_interview_id_fkey'
            columns: ['result_interview_id']
            referencedRelation: 'result_interview'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_my_role_code: {
        Args: Record<PropertyKey, never>
        Returns: string | null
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
