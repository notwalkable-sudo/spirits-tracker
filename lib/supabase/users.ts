/**
 * Supabase Users Operations
 *
 * User search, following, and profile operations
 */

import { createClient } from './client';
import type { Profile } from '../types';

/**
 * Search users by username
 */
export async function searchUsers(query: string): Promise<Profile[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('profiles') as any)
      .select('*')
      .ilike('username', `%${query}%`)
      .limit(20);

    if (error) {
      console.error('Error searching users:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
}

/**
 * Get user profile by username
 */
export async function getUserByUsername(username: string): Promise<Profile | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('profiles') as any)
      .select('*')
      .eq('username', username)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error getting user by username:', error);
    return null;
  }
}

/**
 * Get user profile by ID
 */
export async function getUserById(userId: string): Promise<Profile | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('profiles') as any)
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error getting user by ID:', error);
    return null;
  }
}

/**
 * Follow a user
 */
export async function followUser(
  currentUserId: string,
  targetUserId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('follows') as any)
      .insert({
        follower_id: currentUserId,
        following_id: targetUserId,
      });

    if (error) {
      console.error('Error following user:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
}

/**
 * Unfollow a user
 */
export async function unfollowUser(
  currentUserId: string,
  targetUserId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('follows') as any)
      .delete()
      .eq('follower_id', currentUserId)
      .eq('following_id', targetUserId);

    if (error) {
      console.error('Error unfollowing user:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return false;
  }
}

/**
 * Check if current user is following target user
 */
export async function isFollowing(
  currentUserId: string,
  targetUserId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('follows') as any)
      .select('follower_id')
      .eq('follower_id', currentUserId)
      .eq('following_id', targetUserId)
      .single();

    if (error) {
      return false;
    }

    return !!data;
  } catch (error) {
    return false;
  }
}

/**
 * Get users that the current user is following
 */
export async function getFollowing(userId: string): Promise<Profile[]> {
  const supabase = createClient();

  try {
    // First, get the list of user IDs being followed
    const { data: follows, error: followsError } = await (supabase
      .from('follows') as any)
      .select('following_id')
      .eq('follower_id', userId);

    if (followsError || !follows || follows.length === 0) {
      console.log('No following users or error:', followsError);
      return [];
    }

    const followingIds = follows.map((f: any) => f.following_id);

    // Fetch profiles separately to avoid join issues
    const { data: profiles, error: profilesError } = await (supabase
      .from('profiles') as any)
      .select('*')
      .in('id', followingIds);

    if (profilesError) {
      console.error('Error getting following profiles:', profilesError);
      return [];
    }

    return profiles || [];
  } catch (error) {
    console.error('Error getting following:', error);
    return [];
  }
}

/**
 * Get users that are following the current user
 */
export async function getFollowers(userId: string): Promise<Profile[]> {
  const supabase = createClient();

  try {
    // First, get the list of follower user IDs
    const { data: follows, error: followsError } = await (supabase
      .from('follows') as any)
      .select('follower_id')
      .eq('following_id', userId);

    if (followsError || !follows || follows.length === 0) {
      console.log('No followers or error:', followsError);
      return [];
    }

    const followerIds = follows.map((f: any) => f.follower_id);

    // Fetch profiles separately to avoid join issues
    const { data: profiles, error: profilesError } = await (supabase
      .from('profiles') as any)
      .select('*')
      .in('id', followerIds);

    if (profilesError) {
      console.error('Error getting follower profiles:', profilesError);
      return [];
    }

    return profiles || [];
  } catch (error) {
    console.error('Error getting followers:', error);
    return [];
  }
}

/**
 * Get follower and following counts for a user
 */
export async function getFollowCounts(userId: string): Promise<{
  followerCount: number;
  followingCount: number;
}> {
  const supabase = createClient();

  try {
    // Get follower count
    const { count: followerCount } = await (supabase
      .from('follows') as any)
      .select('*', { count: 'exact', head: true })
      .eq('following_id', userId);

    // Get following count
    const { count: followingCount } = await (supabase
      .from('follows') as any)
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', userId);

    return {
      followerCount: followerCount || 0,
      followingCount: followingCount || 0,
    };
  } catch (error) {
    console.error('Error getting follow counts:', error);
    return {
      followerCount: 0,
      followingCount: 0,
    };
  }
}

/**
 * Upload avatar image to Supabase Storage
 */
async function uploadAvatar(
  userId: string,
  file: File
): Promise<string | null> {
  const supabase = createClient();

  try {
    // Create a unique filename
    const ext = file.name.split('.').pop() || 'jpg';
    const filename = `${userId}/avatar.${ext}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('bottle-images')
      .upload(filename, file, {
        contentType: file.type,
        upsert: true, // Overwrite if exists
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from('bottle-images').getPublicUrl(filename);

    return publicUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateProfile(
  userId: string,
  updates: {
    username?: string;
    bio?: string;
  },
  avatarFile?: File
): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();

  try {
    // Upload avatar if provided
    let avatarUrl: string | null = null;
    if (avatarFile) {
      avatarUrl = await uploadAvatar(userId, avatarFile);
      if (!avatarUrl) {
        return { success: false, error: 'Failed to upload avatar' };
      }
    }

    // Check if username is being changed and if it's already taken
    if (updates.username) {
      const { data: existingUser } = await (supabase
        .from('profiles') as any)
        .select('id')
        .eq('username', updates.username)
        .neq('id', userId)
        .single();

      if (existingUser) {
        return { success: false, error: 'Username is already taken' };
      }
    }

    // Prepare update data
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.username) updateData.username = updates.username;
    if (updates.bio !== undefined) updateData.bio = updates.bio;
    if (avatarUrl) updateData.avatar_url = avatarUrl;

    // Update profile in database
    const { error } = await (supabase
      .from('profiles') as any)
      .update(updateData)
      .eq('id', userId);

    if (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'Failed to update profile' };
    }

    return { success: true };
  } catch (error) {
    console.error('Error updating profile:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}
