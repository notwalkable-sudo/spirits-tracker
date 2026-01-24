'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { followUser, unfollowUser, isFollowing } from '@/lib/supabase/users';

interface FollowButtonProps {
  targetUserId: string;
  onFollowChange?: () => void;
}

export default function FollowButton({ targetUserId, onFollowChange }: FollowButtonProps) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  // Check if already following on mount
  useEffect(() => {
    async function checkFollowStatus() {
      if (!user) return;

      setCheckingStatus(true);
      const isFollowingUser = await isFollowing(user.id, targetUserId);
      setFollowing(isFollowingUser);
      setCheckingStatus(false);
    }

    checkFollowStatus();
  }, [user, targetUserId]);

  const handleToggleFollow = async () => {
    if (!user || loading) return;

    setLoading(true);

    if (following) {
      // Unfollow
      const success = await unfollowUser(user.id, targetUserId);
      if (success) {
        setFollowing(false);
        onFollowChange?.();
      }
    } else {
      // Follow
      const success = await followUser(user.id, targetUserId);
      if (success) {
        setFollowing(true);
        onFollowChange?.();
      }
    }

    setLoading(false);
  };

  // Don't show button if checking status
  if (checkingStatus) {
    return (
      <div className="w-24 h-9 bg-gray-200 rounded-md animate-pulse"></div>
    );
  }

  return (
    <button
      onClick={handleToggleFollow}
      disabled={loading}
      className={`
        px-4 py-2 rounded-md font-medium transition-colors
        ${
          following
            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            : 'bg-whiskey-600 text-white hover:bg-whiskey-700'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          {following ? 'Unfollowing...' : 'Following...'}
        </span>
      ) : (
        <span>{following ? 'Following' : 'Follow'}</span>
      )}
    </button>
  );
}
