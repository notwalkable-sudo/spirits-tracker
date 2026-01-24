'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getUserByUsername, getFollowCounts } from '@/lib/supabase/users';
import { getUserBottles } from '@/lib/supabase/bottles';
import { useAuth } from '@/contexts/AuthContext';
import type { Profile, Bottle } from '@/lib/types';
import FollowButton from '@/components/FollowButton';
import BottleCard from '@/components/BottleCard';

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const username = params.username as string;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [followCounts, setFollowCounts] = useState({
    followerCount: 0,
    followingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    setLoading(true);
    setNotFound(false);

    const userProfile = await getUserByUsername(username);

    if (!userProfile) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setProfile(userProfile);

    // Load user's bottles and follow counts in parallel
    const [userBottles, counts] = await Promise.all([
      getUserBottles(userProfile.id),
      getFollowCounts(userProfile.id),
    ]);

    setBottles(userBottles);
    setFollowCounts(counts);
    setLoading(false);
  };

  const handleFollowChange = () => {
    // Reload follow counts when follow status changes
    if (profile) {
      getFollowCounts(profile.id).then(setFollowCounts);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading profile...</p>
          </div>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">User Not Found</h1>
            <p className="text-gray-600 mb-8">
              The user @{username} doesn&apos;t exist.
            </p>
            <button
              onClick={() => router.push('/users')}
              className="px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
            >
              Search Users
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isOwnProfile = user?.id === profile?.id;
  const totalValue = bottles.reduce((sum, bottle) => sum + bottle.retailPrice, 0);

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-whiskey-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-4xl font-bold text-gray-900">
                  @{profile?.username}
                </h1>
                {isOwnProfile && (
                  <span className="px-3 py-1 bg-whiskey-100 text-whiskey-800 rounded-full text-sm font-medium">
                    You
                  </span>
                )}
              </div>

              {profile?.bio && (
                <p className="text-lg text-gray-600 mb-4">{profile.bio}</p>
              )}

              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="font-bold text-gray-900">{bottles.length}</span>
                  <span className="text-gray-600 ml-1">
                    {bottles.length === 1 ? 'bottle' : 'bottles'}
                  </span>
                </div>
                <button
                  onClick={() => router.push(`/users/${username}/following`)}
                  className="hover:text-whiskey-600 transition-colors cursor-pointer hover:underline"
                >
                  <span className="font-bold text-gray-900">
                    {followCounts.followingCount}
                  </span>
                  <span className="text-gray-600 ml-1">following</span>
                </button>
                <button
                  onClick={() => router.push(`/users/${username}/followers`)}
                  className="hover:text-whiskey-600 transition-colors cursor-pointer hover:underline"
                >
                  <span className="font-bold text-gray-900">
                    {followCounts.followerCount}
                  </span>
                  <span className="text-gray-600 ml-1">
                    {followCounts.followerCount === 1 ? 'follower' : 'followers'}
                  </span>
                </button>
                {bottles.length > 0 && (
                  <>
                    <span className="text-gray-400">•</span>
                    <div>
                      <span className="text-gray-600">Total value: </span>
                      <span className="font-bold text-gray-900">
                        ${totalValue.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {!isOwnProfile && user && (
              <div className="ml-6">
                <FollowButton
                  targetUserId={profile!.id}
                  onFollowChange={handleFollowChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottles Collection */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {isOwnProfile ? 'Your Collection' : `${profile?.username}'s Collection`}
        </h2>

        {bottles.length === 0 ? (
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
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No bottles yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              {isOwnProfile
                ? 'Start building your collection'
                : `${profile?.username} hasn't added any bottles yet`}
            </p>
            {isOwnProfile && (
              <button
                onClick={() => router.push('/')}
                className="mt-6 px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
              >
                Go to My Collection
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bottles.map((bottle) => (
              <BottleCard
                key={bottle.id}
                bottle={bottle}
                onEdit={() => {}}
                onDelete={() => {}}
                onViewReviews={() => router.push(`/bottles/${bottle.id}`)}
                readOnly={!isOwnProfile}
              />
            ))}
          </div>
        )}

        {/* Back Navigation */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.back()}
            className="text-whiskey-600 hover:text-whiskey-700 font-medium"
          >
            ← Back
          </button>
        </div>
      </div>
    </main>
  );
}
