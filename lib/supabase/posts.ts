/**
 * Supabase Posts Operations
 *
 * CRUD operations for user text posts in the activity feed
 */

import { createClient } from './client';
import type { Post } from '../types';

/**
 * Create a new post
 */
export async function createPost(
  userId: string,
  content: string
): Promise<Post | null> {
  const supabase = createClient();

  try {
    // Validate content is not empty and within length limit
    const trimmedContent = content.trim();
    if (trimmedContent.length === 0) {
      console.error('Post content cannot be empty');
      return null;
    }
    if (trimmedContent.length > 500) {
      console.error('Post content cannot exceed 500 characters');
      return null;
    }

    const { data, error } = await (supabase
      .from('posts') as any)
      .insert({
        user_id: userId,
        content: trimmedContent,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating post:', error);
      return null;
    }

    return {
      id: data.id,
      user_id: data.user_id,
      content: data.content,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  } catch (error) {
    console.error('Error creating post:', error);
    return null;
  }
}

/**
 * Update an existing post
 */
export async function updatePost(
  postId: string,
  userId: string,
  content: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    // Validate content is not empty and within length limit
    const trimmedContent = content.trim();
    if (trimmedContent.length === 0) {
      console.error('Post content cannot be empty');
      return false;
    }
    if (trimmedContent.length > 500) {
      console.error('Post content cannot exceed 500 characters');
      return false;
    }

    const { error } = await (supabase
      .from('posts') as any)
      .update({
        content: trimmedContent,
        updated_at: new Date().toISOString(),
      })
      .eq('id', postId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating post:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating post:', error);
    return false;
  }
}

/**
 * Delete a post
 */
export async function deletePost(
  postId: string,
  userId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('posts') as any)
      .delete()
      .eq('id', postId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting post:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting post:', error);
    return false;
  }
}

/**
 * Get all posts by a specific user
 */
export async function getUserPosts(userId: string): Promise<Post[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('posts') as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user posts:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error getting user posts:', error);
    return [];
  }
}
