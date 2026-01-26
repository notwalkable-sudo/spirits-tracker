// ============================================================================
// BOTTLE TYPES (Existing - keeping for localStorage compatibility)
// ============================================================================

export interface Bottle {
  id: string;              // UUID
  name: string;            // Bottle name
  distillery: string;      // Distillery name
  purchaseDate: string;    // ISO date string
  retailPrice: number;     // Price in dollars
  proof: number;           // Alcohol proof
  imageBase64?: string;    // Base64 encoded image (optional) - NOTE: Will be URL from Supabase Storage
  rating?: number;         // Rating from 1-10 (optional)
  bottleSize?: string;     // Bottle size (e.g., "750ml", "1L") (optional)
  alcoholType?: string;    // Type of alcohol (e.g., "Bourbon", "Scotch") (optional)
}

export interface BottleFormData {
  name: string;
  distillery: string;
  purchaseDate: string;
  retailPrice: string;
  proof: string;
  imageBase64?: string;
  rating?: string;
  bottleSize?: string;
  alcoholType?: string;
}

// ============================================================================
// SUPABASE TYPES (New social features)
// ============================================================================

export interface Profile {
  id: string;              // User ID (matches auth.users.id)
  username: string;        // Unique username
  bio?: string;            // Optional bio
  avatar_url?: string;     // Optional avatar URL
  created_at: string;      // ISO date string
  updated_at: string;      // ISO date string
}

export interface Collection {
  id: string;              // UUID
  user_id: string;         // Owner's user ID
  name: string;            // Collection name
  description?: string;    // Optional description
  is_public: boolean;      // Public/private flag
  created_at: string;      // ISO date string
  updated_at: string;      // ISO date string
}

export interface Review {
  id: string;              // UUID
  user_id: string;         // Reviewer's user ID
  bottle_id: string;       // Bottle being reviewed
  rating: number;          // 1-10 rating
  review_text?: string;    // Optional review text
  created_at: string;      // ISO date string
  updated_at: string;      // ISO date string
}

export interface Follow {
  follower_id: string;     // User who is following
  following_id: string;    // User being followed
  created_at: string;      // ISO date string
}

export interface Post {
  id: string;              // UUID
  user_id: string;         // Post author's user ID
  content: string;         // Post content (max 500 chars)
  created_at: string;      // ISO date string
  updated_at: string;      // ISO date string
}

// ============================================================================
// EXTENDED TYPES (with joined data)
// ============================================================================

export interface BottleWithUser extends Bottle {
  user?: Profile;          // Bottle owner's profile
}

export interface ReviewWithUser extends Review {
  user?: Profile;          // Reviewer's profile
}

export interface CollectionWithBottles extends Collection {
  bottles?: Bottle[];      // Bottles in the collection
  bottle_count?: number;   // Count of bottles
}

// ============================================================================
// BOTTLE TEMPLATE TYPES (Reference database for search)
// ============================================================================

export interface BottleTemplate {
  id: string;
  name: string;
  distillery: string;
  alcohol_type?: string;
  proof?: number;
  bottle_size?: string;
  suggested_price?: number;
  image_url?: string;
  description?: string;
}

// ============================================================================
// ACTIVITY FEED TYPES
// ============================================================================

export type FeedItemType = 'bottle' | 'review' | 'collection' | 'post';

export interface FeedItem {
  id: string;
  type: FeedItemType;
  user_id: string;
  username: string;
  user_avatar?: string;
  created_at: string;
  // Bottle-specific fields
  bottle_id?: string;
  bottle_name?: string;
  bottle_distillery?: string;
  bottle_image?: string;
  bottle_price?: number;
  bottle_proof?: number;
  // Review-specific fields
  review_id?: string;
  review_rating?: number;
  review_text?: string;
  // Collection-specific fields
  collection_id?: string;
  collection_name?: string;
  collection_description?: string;
  collection_is_public?: boolean;
  // Post-specific fields
  post_id?: string;
  post_content?: string;
}
