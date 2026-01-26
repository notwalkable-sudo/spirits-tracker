'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getFollowingFeed } from '@/lib/supabase/feed';
import { createPost, deletePost, updatePost } from '@/lib/supabase/posts';
import PostForm from '@/components/PostForm';
import type { FeedItem } from '@/lib/types';

export default function FeedPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadFeed();
    }
  }, [user]);

  const loadFeed = async () => {
    if (!user) return;

    setLoading(true);
    const items = await getFollowingFeed(user.id);
    setFeedItems(items);
    setLoading(false);
  };

  const handleCreatePost = async (content: string) => {
    if (!user) return;

    const post = await createPost(user.id, content);
    if (post) {
      // Reload the feed to show the new post
      await loadFeed();
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;

    const success = await deletePost(postId, user.id);
    if (success) {
      // Reload the feed to remove the deleted post
      await loadFeed();
    }
  };

  const handleEditPost = async (postId: string, content: string) => {
    if (!user) return;

    const success = await updatePost(postId, user.id, content);
    if (success) {
      // Reload the feed to show updated post
      await loadFeed();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const renderFeedItem = (item: FeedItem) => {
    const userInitial = item.username?.[0]?.toUpperCase() || 'U';

    if (item.type === 'bottle') {
      return (
        <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-whiskey-100 flex items-center justify-center">
              <span className="text-whiskey-700 font-semibold">{userInitial}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-semibold text-gray-900">{item.username}</span>
                <span className="text-gray-600"> added a new bottle</span>
              </p>
              <p className="text-xs text-gray-500">{formatDate(item.created_at)}</p>
            </div>
          </div>

          {/* Bottle Content */}
          <div className="flex gap-4">
            {/* Bottle Image */}
            <div className="w-24 h-24 bg-gradient-to-br from-whiskey-100 to-whiskey-200 rounded-md flex-shrink-0">
              {item.bottle_image ? (
                <img
                  src={item.bottle_image}
                  alt={item.bottle_name || 'Bottle'}
                  className="w-full h-full object-cover rounded-md"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-whiskey-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              )}
            </div>

            {/* Bottle Info */}
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{item.bottle_name}</h3>
              <p className="text-sm text-gray-600">{item.bottle_distillery}</p>
              <div className="mt-2 flex gap-4 text-xs text-gray-500">
                {item.bottle_proof && <span>{item.bottle_proof}° Proof</span>}
                {item.bottle_price && <span>{formatPrice(item.bottle_price)}</span>}
              </div>
            </div>
          </div>

          {/* View Button */}
          <button
            onClick={() => router.push(`/users/${item.username}`)}
            className="mt-3 text-sm text-whiskey-600 hover:text-whiskey-700 font-medium"
          >
            View {item.username}&apos;s profile →
          </button>
        </div>
      );
    }

    if (item.type === 'review') {
      return (
        <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-whiskey-100 flex items-center justify-center">
              <span className="text-whiskey-700 font-semibold">{userInitial}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-semibold text-gray-900">{item.username}</span>
                <span className="text-gray-600"> reviewed a bottle</span>
              </p>
              <p className="text-xs text-gray-500">{formatDate(item.created_at)}</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xl font-bold text-whiskey-600">{item.review_rating}</span>
              <span className="text-sm text-gray-500">/10</span>
            </div>
          </div>

          {/* Review Content */}
          <div className="flex gap-4">
            {/* Bottle Image */}
            {item.bottle_image && (
              <div className="w-16 h-16 bg-gradient-to-br from-whiskey-100 to-whiskey-200 rounded-md flex-shrink-0">
                <img
                  src={item.bottle_image}
                  alt={item.bottle_name || 'Bottle'}
                  className="w-full h-full object-cover rounded-md"
                />
              </div>
            )}

            {/* Review Info */}
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{item.bottle_name}</h3>
              {item.bottle_distillery && (
                <p className="text-sm text-gray-600">{item.bottle_distillery}</p>
              )}
              {item.review_text && (
                <p className="mt-2 text-sm text-gray-700 line-clamp-2">{item.review_text}</p>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (item.type === 'collection') {
      return (
        <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-whiskey-100 flex items-center justify-center">
              <span className="text-whiskey-700 font-semibold">{userInitial}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-semibold text-gray-900">{item.username}</span>
                <span className="text-gray-600"> created a public collection</span>
              </p>
              <p className="text-xs text-gray-500">{formatDate(item.created_at)}</p>
            </div>
          </div>

          {/* Collection Content */}
          <div className="pl-13">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-whiskey-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              {item.collection_name}
            </h3>
            {item.collection_description && (
              <p className="mt-1 text-sm text-gray-600">{item.collection_description}</p>
            )}
          </div>

          {/* View Button */}
          <button
            onClick={() => router.push(`/users/${item.username}`)}
            className="mt-3 text-sm text-whiskey-600 hover:text-whiskey-700 font-medium"
          >
            View collection →
          </button>
        </div>
      );
    }

    if (item.type === 'post') {
      const isOwnPost = user?.id === item.user_id;

      return (
        <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-whiskey-100 flex items-center justify-center">
              <span className="text-whiskey-700 font-semibold">{userInitial}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-semibold text-gray-900">{item.username}</span>
              </p>
              <p className="text-xs text-gray-500">{formatDate(item.created_at)}</p>
            </div>
            {isOwnPost && (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const newContent = prompt('Edit post:', item.post_content);
                    if (newContent && newContent.trim() && item.post_id) {
                      handleEditPost(item.post_id, newContent);
                    }
                  }}
                  className="text-sm text-gray-600 hover:text-whiskey-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this post?') && item.post_id) {
                      handleDeletePost(item.post_id);
                    }
                  }}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Post Content */}
          <div className="pl-13">
            <p className="text-gray-900 whitespace-pre-wrap">{item.post_content}</p>
          </div>
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your feed...</p>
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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Activity Feed</h1>
            <p className="mt-1 text-sm text-gray-600">
              Recent activity from people you follow
            </p>
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Post Form */}
        <PostForm onSubmit={handleCreatePost} />

        {feedItems.length === 0 ? (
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
            <h3 className="mt-4 text-lg font-medium text-gray-900">No activity yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Follow other users to see their activity here
            </p>
            <button
              onClick={() => router.push('/users')}
              className="mt-6 px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
            >
              Discover Users
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {feedItems.map((item) => renderFeedItem(item))}
          </div>
        )}
      </div>
    </main>
  );
}
