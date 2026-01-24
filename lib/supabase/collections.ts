/**
 * Supabase Collections Operations
 *
 * CRUD operations for collections and managing bottles in collections
 */

import { createClient } from './client';
import type { Collection, Bottle } from '../types';

/**
 * Get all collections for a user
 */
export async function getUserCollections(userId: string): Promise<Collection[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('collections') as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching collections:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error getting collections:', error);
    return [];
  }
}

/**
 * Get a single collection by ID
 */
export async function getCollectionById(
  collectionId: string,
  userId: string
): Promise<Collection | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('collections') as any)
      .select('*')
      .eq('id', collectionId)
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error getting collection:', error);
    return null;
  }
}

/**
 * Create a new collection
 */
export async function createCollection(
  userId: string,
  name: string,
  description?: string,
  isPublic: boolean = false
): Promise<Collection | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('collections') as any)
      .insert({
        user_id: userId,
        name: name.trim(),
        description: description?.trim() || null,
        is_public: isPublic,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating collection:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating collection:', error);
    return null;
  }
}

/**
 * Update a collection
 */
export async function updateCollection(
  collectionId: string,
  userId: string,
  updates: {
    name?: string;
    description?: string | null;
    is_public?: boolean;
  }
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('collections') as any)
      .update(updates)
      .eq('id', collectionId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating collection:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating collection:', error);
    return false;
  }
}

/**
 * Delete a collection
 */
export async function deleteCollection(
  collectionId: string,
  userId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('collections') as any)
      .delete()
      .eq('id', collectionId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting collection:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting collection:', error);
    return false;
  }
}

/**
 * Add a bottle to a collection
 */
export async function addBottleToCollection(
  collectionId: string,
  bottleId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('collection_bottles') as any)
      .insert({
        collection_id: collectionId,
        bottle_id: bottleId,
      });

    if (error) {
      // Check if already exists (duplicate key error)
      if (error.code === '23505') {
        return true; // Already in collection, consider it success
      }
      console.error('Error adding bottle to collection:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      alert(`Database error: ${error.message || 'Unknown error'}\n\nThis is likely an RLS policy issue. Please run FIX_COLLECTION_BOTTLES_RLS.sql in Supabase.`);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error adding bottle to collection:', error);
    return false;
  }
}

/**
 * Remove a bottle from a collection
 */
export async function removeBottleFromCollection(
  collectionId: string,
  bottleId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('collection_bottles') as any)
      .delete()
      .eq('collection_id', collectionId)
      .eq('bottle_id', bottleId);

    if (error) {
      console.error('Error removing bottle from collection:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error removing bottle from collection:', error);
    return false;
  }
}

/**
 * Get all bottles in a collection
 */
export async function getCollectionBottles(collectionId: string): Promise<Bottle[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('collection_bottles') as any)
      .select(`
        bottle_id,
        bottles (*)
      `)
      .eq('collection_id', collectionId);

    if (error) {
      console.error('Error fetching collection bottles:', error);
      return [];
    }

    // Extract bottles from the join result
    return (data || [])
      .map((item: any) => {
        if (!item.bottles) return null;
        return {
          id: item.bottles.id,
          name: item.bottles.name,
          distillery: item.bottles.distillery,
          purchaseDate: item.bottles.purchase_date,
          retailPrice: item.bottles.retail_price,
          proof: item.bottles.proof,
          imageBase64: item.bottles.image_url,
          rating: item.bottles.rating,
          bottleSize: item.bottles.bottle_size,
          alcoholType: item.bottles.alcohol_type,
        };
      })
      .filter(Boolean);
  } catch (error) {
    console.error('Error getting collection bottles:', error);
    return [];
  }
}

/**
 * Get collections that contain a specific bottle
 */
export async function getCollectionsForBottle(
  bottleId: string,
  userId: string
): Promise<Collection[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('collection_bottles') as any)
      .select(`
        collection_id,
        collections (*)
      `)
      .eq('bottle_id', bottleId);

    if (error) {
      console.error('Error fetching collections for bottle:', error);
      return [];
    }

    // Filter to only user's collections and extract collection data
    return (data || [])
      .map((item: any) => item.collections)
      .filter((collection: any) => collection && collection.user_id === userId);
  } catch (error) {
    console.error('Error getting collections for bottle:', error);
    return [];
  }
}

/**
 * Get collection count for a user
 */
export async function getCollectionCount(userId: string): Promise<number> {
  const supabase = createClient();

  try {
    const { count, error } = await (supabase
      .from('collections') as any)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) {
      console.error('Error getting collection count:', error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error('Error getting collection count:', error);
    return 0;
  }
}

/**
 * Get public collections from users that the current user follows
 */
export async function getFollowingPublicCollections(userId: string): Promise<Collection[]> {
  const supabase = createClient();

  try {
    // Get list of users that current user follows
    const { data: follows, error: followsError } = await (supabase
      .from('follows') as any)
      .select('following_id')
      .eq('follower_id', userId);

    if (followsError || !follows || follows.length === 0) {
      return [];
    }

    const followingIds = follows.map((f: any) => f.following_id);

    // Get public collections from those users
    const { data, error } = await (supabase
      .from('collections') as any)
      .select('*')
      .in('user_id', followingIds)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching following public collections:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error getting following public collections:', error);
    return [];
  }
}
