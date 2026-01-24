'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { searchUsers } from '@/lib/supabase/users';
import { useAuth } from '@/contexts/AuthContext';
import type { Profile } from '@/lib/types';
import FollowButton from '@/components/FollowButton';

export default function UsersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (searchQuery.trim().length < 2) {
      return;
    }

    setSearching(true);
    setHasSearched(true);
    const users = await searchUsers(searchQuery);
    setResults(users);
    setSearching(false);
  };

  const handleViewProfile = (username: string) => {
    router.push(`/users/${username}`);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-whiskey-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Discover Users</h1>
          <p className="mt-1 text-sm text-gray-600">
            Find other spirit collectors to follow
          </p>
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by username..."
                className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 text-lg"
              />
            </div>
            <button
              type="submit"
              disabled={searching || searchQuery.trim().length < 2}
              className="px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {searching ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Searching...
                </span>
              ) : (
                'Search'
              )}
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Enter at least 2 characters to search
          </p>
        </form>

        {/* Results */}
        {searching ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Searching users...</p>
            </div>
          </div>
        ) : hasSearched ? (
          results.length > 0 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Found {results.length} {results.length === 1 ? 'user' : 'users'}
              </h2>
              <div className="grid gap-4">
                {results.map((profile) => (
                  <div
                    key={profile.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <button
                          onClick={() => handleViewProfile(profile.username)}
                          className="text-left hover:text-whiskey-600 transition-colors"
                        >
                          <h3 className="text-xl font-semibold text-gray-900">
                            @{profile.username}
                          </h3>
                          {profile.bio && (
                            <p className="mt-1 text-gray-600">{profile.bio}</p>
                          )}
                        </button>
                      </div>
                      {user && user.id !== profile.id && (
                        <div className="ml-4">
                          <FollowButton targetUserId={profile.id} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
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
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                No users found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try a different search term
              </p>
            </div>
          )
        ) : (
          <div className="text-center py-12">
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">
              Start searching
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Enter a username to find other spirit collectors
            </p>
          </div>
        )}

        {/* Back to Home */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/')}
            className="text-whiskey-600 hover:text-whiskey-700 font-medium"
          >
            ← Back to Collection
          </button>
        </div>
      </div>
    </main>
  );
}
