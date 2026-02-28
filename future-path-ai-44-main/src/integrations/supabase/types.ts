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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      abbreviation_mappings: {
        Row: {
          abbreviation: string
          full_text: string
          id: string
        }
        Insert: {
          abbreviation: string
          full_text: string
          id?: string
        }
        Update: {
          abbreviation?: string
          full_text?: string
          id?: string
        }
        Relationships: []
      }
      majors: {
        Row: {
          automation_risk: string | null
          average_salary: string | null
          competitiveness_level: string | null
          created_at: string
          future_trend: string | null
          id: string
          name: string
          required_subjects: string[] | null
          suitable_personality: string | null
        }
        Insert: {
          automation_risk?: string | null
          average_salary?: string | null
          competitiveness_level?: string | null
          created_at?: string
          future_trend?: string | null
          id?: string
          name: string
          required_subjects?: string[] | null
          suitable_personality?: string | null
        }
        Update: {
          automation_risk?: string | null
          average_salary?: string | null
          competitiveness_level?: string | null
          created_at?: string
          future_trend?: string | null
          id?: string
          name?: string
          required_subjects?: string[] | null
          suitable_personality?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          career_goal: string | null
          created_at: string
          economic_condition: string | null
          grade: string | null
          id: string
          location: string | null
          name: string | null
          updated_at: string
          user_id: string
          avatar_url: string | null
        }
        Insert: {
          age?: number | null
          career_goal?: string | null
          created_at?: string
          economic_condition?: string | null
          grade?: string | null
          id?: string
          location?: string | null
          name?: string | null
          updated_at?: string
          user_id: string
          avatar_url?: string | null
        }
        Update: {
          age?: number | null
          career_goal?: string | null
          created_at?: string
          economic_condition?: string | null
          grade?: string | null
          id?: string
          location?: string | null
          name?: string | null
          updated_at?: string
          user_id?: string
          avatar_url?: string | null
        }
        Relationships: []
      }
      quiz_results: {
        Row: {
          created_at: string
          creative_score: number | null
          dominant_type: string | null
          id: string
          logic_score: number | null
          social_score: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          creative_score?: number | null
          dominant_type?: string | null
          id?: string
          logic_score?: number | null
          social_score?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          creative_score?: number | null
          dominant_type?: string | null
          id?: string
          logic_score?: number | null
          social_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      career_tests: {
        Row: {
          id: string;
          user_id: string;
          answers: Json;
          logic_score: number | null;
          social_score: number | null;
          creative_score: number | null;
          explanation: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          answers: Json;
          logic_score?: number | null;
          social_score?: number | null;
          creative_score?: number | null;
          explanation?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          answers?: Json;
          logic_score?: number | null;
          social_score?: number | null;
          creative_score?: number | null;
          explanation?: string | null;
          created_at?: string;
        };
        Relationships: [];
      }
      saved_items: {
        Row: {
          category: string
          created_at: string
          id: string
          item: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          item: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          item?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_chat_history: {
        Row: {
          id: string;
          user_id: string;
          prompt: string;
          response: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          prompt: string;
          response: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          prompt?: string;
          response?: string;
          created_at?: string;
        };
        Relationships: [];
      }
      analysis_results: {
        Row: {
          id: string
          user_id: string
          data: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          data: Json
        }
        Update: {
          id?: string
          user_id?: string
          data?: Json
        }
        Relationships: []
      }
      scores: {
        Row: {
          created_at: string
          id: string
          overall_average: number | null
          strong_subjects: string[] | null
          updated_at: string
          user_id: string
          weak_subjects: string[] | null
          year10: Json | null
          year11: Json | null
          year12: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          overall_average?: number | null
          strong_subjects?: string[] | null
          updated_at?: string
          user_id: string
          weak_subjects?: string[] | null
          year10?: Json | null
          year11?: Json | null
          year12?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          overall_average?: number | null
          strong_subjects?: string[] | null
          updated_at?: string
          user_id?: string
          weak_subjects?: string[] | null
          year10?: Json | null
          year11?: Json | null
          year12?: Json | null
        }
        Relationships: []
      }
      universities: {
        Row: {
          admission_blocks: string[] | null
          average_score: number | null
          created_at: string
          description: string | null
          id: string
          image: string | null
          location: string | null
          majors: string[] | null
          name: string
        }
        Insert: {
          admission_blocks?: string[] | null
          average_score?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          location?: string | null
          majors?: string[] | null
          name: string
        }
        Update: {
          admission_blocks?: string[] | null
          average_score?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          location?: string | null
          majors?: string[] | null
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
