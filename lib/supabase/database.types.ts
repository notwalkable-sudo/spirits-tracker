/**
 * Database Types for Supabase
 *
 * These types are generated based on the database schema.
 * You can auto-generate these types using Supabase CLI:
 *
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          bio: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          bio?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          bio?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      bottles: {
        Row: {
          id: string
          user_id: string
          name: string
          distillery: string
          purchase_date: string
          retail_price: number
          proof: number
          image_url: string | null
          rating: number | null
          bottle_size: string | null
          alcohol_type: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          distillery: string
          purchase_date: string
          retail_price: number
          proof: number
          image_url?: string | null
          rating?: number | null
          bottle_size?: string | null
          alcohol_type?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          distillery?: string
          purchase_date?: string
          retail_price?: number
          proof?: number
          image_url?: string | null
          rating?: number | null
          bottle_size?: string | null
          alcohol_type?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      collections: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      collection_bottles: {
        Row: {
          collection_id: string
          bottle_id: string
          added_at: string
        }
        Insert: {
          collection_id: string
          bottle_id: string
          added_at?: string
        }
        Update: {
          collection_id?: string
          bottle_id?: string
          added_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          user_id: string
          bottle_id: string
          rating: number
          review_text: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bottle_id: string
          rating: number
          review_text?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bottle_id?: string
          rating?: number
          review_text?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      follows: {
        Row: {
          follower_id: string
          following_id: string
          created_at: string
        }
        Insert: {
          follower_id: string
          following_id: string
          created_at?: string
        }
        Update: {
          follower_id?: string
          following_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      user_bottle_stats: {
        Row: {
          user_id: string | null
          username: string | null
          bottle_count: number | null
          total_value: number | null
          avg_rating: number | null
        }
      }
      user_follow_stats: {
        Row: {
          user_id: string | null
          username: string | null
          follower_count: number | null
          following_count: number | null
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
