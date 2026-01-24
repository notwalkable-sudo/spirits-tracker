/**
 * Supabase Reviews Operations
 *
 * CRUD operations for bottle reviews and ratings
 */

import { createClient } from './client';
import type { Review, Profile } from '../types';

export interface ReviewWithUser extends Review {
  user?: Profile;
}

/**
 * Get all reviews for a specific bottle
 */
export async function getBottleReviews(bottleId: string): Promise<ReviewWithUser[]> {
  const supabase = createClient();

  try {
    // First, get the reviews
    const { data: reviewsData, error: reviewsError } = await (supabase
      .from('reviews') as any)
      .select('*')
      .eq('bottle_id', bottleId)
      .order('created_at', { ascending: false });

    console.log('getBottleReviews - bottleId:', bottleId);
    console.log('getBottleReviews - reviewsData:', reviewsData);
    console.log('getBottleReviews - reviewsError:', reviewsError);

    if (reviewsError) {
      console.error('Error fetching bottle reviews:', reviewsError);
      alert(`Error loading reviews: ${reviewsError.message}`);
      return [];
    }

    if (!reviewsData || reviewsData.length === 0) {
      return [];
    }

    // Get unique user IDs
    const userIds = [...new Set(reviewsData.map((r: any) => r.user_id))];

    // Fetch all user profiles
    const { data: profilesData, error: profilesError } = await (supabase
      .from('profiles') as any)
      .select('*')
      .in('id', userIds);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
    }

    // Create a map of user profiles
    const profilesMap = new Map();
    (profilesData || []).forEach((profile: any) => {
      profilesMap.set(profile.id, profile);
    });

    // Combine reviews with user data
    const mappedReviews = reviewsData.map((review: any) => {
      const userProfile = profilesMap.get(review.user_id);
      return {
        id: review.id,
        bottle_id: review.bottle_id,
        user_id: review.user_id,
        rating: review.rating,
        review_text: review.review_text,
        created_at: review.created_at,
        updated_at: review.updated_at,
        user: userProfile ? {
          id: userProfile.id,
          username: userProfile.username,
          avatar_url: userProfile.avatar_url,
          bio: userProfile.bio,
          created_at: userProfile.created_at,
        } : undefined,
      };
    });

    console.log('getBottleReviews - mapped reviews:', mappedReviews);
    return mappedReviews;
  } catch (error) {
    console.error('Error getting bottle reviews:', error);
    return [];
  }
}

/**
 * Get a specific user's review for a bottle
 */
export async function getUserReview(
  bottleId: string,
  userId: string
): Promise<Review | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('reviews') as any)
      .select('*')
      .eq('bottle_id', bottleId)
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      bottle_id: data.bottle_id,
      user_id: data.user_id,
      rating: data.rating,
      review_text: data.review_text,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Create a new review
 */
export async function createReview(
  userId: string,
  bottleId: string,
  rating: number,
  reviewText?: string
): Promise<Review | null> {
  const supabase = createClient();

  try {
    // Validate rating is between 1-10
    if (rating < 1 || rating > 10) {
      console.error('Rating must be between 1 and 10');
      return null;
    }

    const { data, error } = await (supabase
      .from('reviews') as any)
      .insert({
        user_id: userId,
        bottle_id: bottleId,
        rating: rating,
        review_text: reviewText?.trim() || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating review:', error);
      return null;
    }

    return {
      id: data.id,
      bottle_id: data.bottle_id,
      user_id: data.user_id,
      rating: data.rating,
      review_text: data.review_text,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  } catch (error) {
    console.error('Error creating review:', error);
    return null;
  }
}

/**
 * Update an existing review
 */
export async function updateReview(
  reviewId: string,
  userId: string,
  rating: number,
  reviewText?: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    // Validate rating is between 1-10
    if (rating < 1 || rating > 10) {
      console.error('Rating must be between 1 and 10');
      return false;
    }

    const { error } = await (supabase
      .from('reviews') as any)
      .update({
        rating: rating,
        review_text: reviewText?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reviewId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating review:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating review:', error);
    return false;
  }
}

/**
 * Delete a review
 */
export async function deleteReview(
  reviewId: string,
  userId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('reviews') as any)
      .delete()
      .eq('id', reviewId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting review:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting review:', error);
    return false;
  }
}

/**
 * Get average rating for a bottle
 */
export async function getAverageRating(bottleId: string): Promise<number | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('reviews') as any)
      .select('rating')
      .eq('bottle_id', bottleId);

    if (error || !data || data.length === 0) {
      return null;
    }

    const sum = data.reduce((acc: number, review: any) => acc + review.rating, 0);
    const average = sum / data.length;

    return Math.round(average * 10) / 10; // Round to 1 decimal place
  } catch (error) {
    console.error('Error getting average rating:', error);
    return null;
  }
}

/**
 * Get review count for a bottle
 */
export async function getReviewCount(bottleId: string): Promise<number> {
  const supabase = createClient();

  try {
    const { count, error } = await (supabase
      .from('reviews') as any)
      .select('*', { count: 'exact', head: true })
      .eq('bottle_id', bottleId);

    if (error) {
      console.error('Error getting review count:', error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error('Error getting review count:', error);
    return 0;
  }
}

/**
 * Get all reviews by a specific user
 */
export async function getUserReviews(userId: string): Promise<ReviewWithUser[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('reviews') as any)
      .select(`
        *,
        bottles (
          id,
          name,
          distillery,
          image_url
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user reviews:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error getting user reviews:', error);
    return [];
  }
}
