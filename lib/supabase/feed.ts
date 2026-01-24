/**
 * Supabase Feed Operations
 *
 * Aggregate activity from followed users
 */

import { createClient } from './client';
import type { FeedItem } from '../types';

/**
 * Get activity feed from followed users
 * Returns a combined feed of bottles, reviews, and collections
 */
export async function getFollowingFeed(userId: string): Promise<FeedItem[]> {
  const supabase = createClient();
  const feedItems: FeedItem[] = [];

  try {
    // Get list of users that current user follows
    const { data: follows, error: followsError } = await (supabase
      .from('follows') as any)
      .select('following_id')
      .eq('follower_id', userId);

    if (followsError || !follows || follows.length === 0) {
      console.log('No following users or error:', followsError);
      return [];
    }

    const followingIds = follows.map((f: any) => f.following_id);
    console.log('Following user IDs:', followingIds);

    // Fetch bottles from followed users (without join to avoid schema cache issues)
    const { data: bottles, error: bottlesError } = await (supabase
      .from('bottles') as any)
      .select('*')
      .in('user_id', followingIds)
      .order('created_at', { ascending: false })
      .limit(20);

    if (bottlesError) {
      console.error('Error fetching bottles:', bottlesError);
    } else if (bottles && bottles.length > 0) {
      // Fetch profiles separately to avoid join issues
      const bottleUserIds = [...new Set(bottles.map((b: any) => b.user_id))];
      const { data: bottleProfiles } = await (supabase
        .from('profiles') as any)
        .select('*')
        .in('id', bottleUserIds);

      const profilesMap = new Map();
      (bottleProfiles || []).forEach((p: any) => {
        profilesMap.set(p.id, p);
      });

      bottles.forEach((bottle: any) => {
        const profile = profilesMap.get(bottle.user_id);
        feedItems.push({
          id: `bottle-${bottle.id}`,
          type: 'bottle',
          user_id: bottle.user_id,
          username: profile?.username || 'Unknown',
          user_avatar: profile?.avatar_url,
          created_at: bottle.created_at,
          bottle_id: bottle.id,
          bottle_name: bottle.name,
          bottle_distillery: bottle.distillery,
          bottle_image: bottle.image_url,
          bottle_price: bottle.retail_price,
          bottle_proof: bottle.proof,
        });
      });
    }

    // Fetch reviews from followed users
    const { data: reviews, error: reviewsError } = await (supabase
      .from('reviews') as any)
      .select('*')
      .in('user_id', followingIds)
      .order('created_at', { ascending: false })
      .limit(20);

    if (reviewsError) {
      console.error('Error fetching reviews:', reviewsError);
    } else if (reviews) {
      // Fetch user profiles
      const reviewUserIds = [...new Set(reviews.map((r: any) => r.user_id))];
      const { data: reviewProfiles } = await (supabase
        .from('profiles') as any)
        .select('*')
        .in('id', reviewUserIds);

      const profilesMap = new Map();
      (reviewProfiles || []).forEach((p: any) => {
        profilesMap.set(p.id, p);
      });

      // Fetch bottle info for reviews
      const bottleIds = [...new Set(reviews.map((r: any) => r.bottle_id))];
      const { data: reviewBottles } = await (supabase
        .from('bottles') as any)
        .select('id, name, distillery, image_url')
        .in('id', bottleIds);

      const bottlesMap = new Map();
      (reviewBottles || []).forEach((b: any) => {
        bottlesMap.set(b.id, b);
      });

      reviews.forEach((review: any) => {
        const profile = profilesMap.get(review.user_id);
        const bottle = bottlesMap.get(review.bottle_id);
        feedItems.push({
          id: `review-${review.id}`,
          type: 'review',
          user_id: review.user_id,
          username: profile?.username || 'Unknown',
          user_avatar: profile?.avatar_url,
          created_at: review.created_at,
          review_id: review.id,
          review_rating: review.rating,
          review_text: review.review_text,
          bottle_id: review.bottle_id,
          bottle_name: bottle?.name || 'Unknown Bottle',
          bottle_distillery: bottle?.distillery,
          bottle_image: bottle?.image_url,
        });
      });
    }

    // Fetch collections from followed users
    const { data: collections, error: collectionsError } = await (supabase
      .from('collections') as any)
      .select('*')
      .in('user_id', followingIds)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(20);

    if (collectionsError) {
      console.error('Error fetching collections:', collectionsError);
    } else if (collections) {
      // Fetch user profiles
      const collectionUserIds = [...new Set(collections.map((c: any) => c.user_id))];
      const { data: collectionProfiles } = await (supabase
        .from('profiles') as any)
        .select('*')
        .in('id', collectionUserIds);

      const profilesMap = new Map();
      (collectionProfiles || []).forEach((p: any) => {
        profilesMap.set(p.id, p);
      });

      collections.forEach((collection: any) => {
        const profile = profilesMap.get(collection.user_id);
        feedItems.push({
          id: `collection-${collection.id}`,
          type: 'collection',
          user_id: collection.user_id,
          username: profile?.username || 'Unknown',
          user_avatar: profile?.avatar_url,
          created_at: collection.created_at,
          collection_id: collection.id,
          collection_name: collection.name,
          collection_description: collection.description,
          collection_is_public: collection.is_public,
        });
      });
    }

    // Sort all feed items by created_at (most recent first)
    feedItems.sort((a, b) => {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    console.log('Total feed items:', feedItems.length);
    return feedItems.slice(0, 50); // Return top 50 most recent items
  } catch (error) {
    console.error('Error getting following feed:', error);
    return [];
  }
}
