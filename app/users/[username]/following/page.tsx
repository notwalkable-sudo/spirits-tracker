'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getUserByUsername, getFollowing } from '@/lib/supabase/users';
import { useAuth } from '@/contexts/AuthContext';
import type { Profile } from '@/lib/types';
import FollowButton from '@/components/FollowButton';

export default function FollowingPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const username = params.username as string;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [following, setFollowing] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFollowing();
  }, [username]);

  const loadFollowing = async () => {
    setLoading(true);

    const userProfile = await getUserByUsername(username);

    if (!userProfile) {
      router.push('/users');
      return;
    }

    setProfile(userProfile);

    const followingList = await getFollowing(userProfile.id);
    setFollowing(followingList);
    setLoading(false);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading following...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-whiskey-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.push(`/users/${username}`)}
            className="text-whiskey-600 hover:text-whiskey-700 font-medium mb-2 flex items-center gap-1"
          >
            ← Back to @{username}
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Following</h1>
          <p className="mt-1 text-sm text-gray-600">
            People @{username} is following
          </p>
        </div>
      </div>

      {/* Following List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {following.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <svg
              className="mx-auto h-24 w-24 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Not following anyone yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              {profile?.username} isn&apos;t following anyone yet
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm divide-y divide-gray-200">
            {following.map((followedUser) => (
              <div
                key={followedUser.id}
                className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-whiskey-100 flex items-center justify-center">
                    <span className="text-whiskey-700 font-semibold text-lg">
                      {followedUser.username[0].toUpperCase()}
                    </span>
                  </div>

                  {/* User Info */}
                  <div className="flex-1">
                    <button
                      onClick={() => router.push(`/users/${followedUser.username}`)}
                      className="text-left"
                    >
                      <h3 className="font-semibold text-gray-900 hover:text-whiskey-600">
                        @{followedUser.username}
                      </h3>
                      {followedUser.bio && (
                        <p className="text-sm text-gray-600 line-clamp-1">{followedUser.bio}</p>
                      )}
                    </button>
                  </div>

                  {/* Follow Button */}
                  {user && user.id !== followedUser.id && (
                    <FollowButton
                      targetUserId={followedUser.id}
                      onFollowChange={loadFollowing}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
