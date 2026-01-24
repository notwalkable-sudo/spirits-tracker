'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Bottle } from '@/lib/types';
import { getUserBottles, addBottle as addBottleToSupabase, updateBottle as updateBottleInSupabase, deleteBottle as deleteBottleFromSupabase } from '@/lib/supabase/bottles';
import { getFollowCounts } from '@/lib/supabase/users';
import { useAuth } from '@/contexts/AuthContext';
import BottleCard from '@/components/BottleCard';
import BottleForm from '@/components/BottleForm';
import Dashboard from '@/components/Dashboard';
import MigrationPrompt from '@/components/MigrationPrompt';
import CollectionSelector from '@/components/CollectionSelector';

type SortOption = 'name' | 'date' | 'price' | 'proof';
type ViewMode = 'dashboard' | 'collection';

export default function Home() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBottle, setEditingBottle] = useState<Bottle | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [loading, setLoading] = useState(true);
  const [followCounts, setFollowCounts] = useState({
    followerCount: 0,
    followingCount: 0,
  });
  const [selectedBottleForCollection, setSelectedBottleForCollection] = useState<string | null>(null);

  const loadBottles = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    const [loadedBottles, counts] = await Promise.all([
      getUserBottles(user.id),
      getFollowCounts(user.id),
    ]);
    setBottles(loadedBottles);
    setFollowCounts(counts);
    setLoading(false);
  }, [user]);

  // Load bottles when user is available
  useEffect(() => {
    if (user) {
      loadBottles();
    }
  }, [user, loadBottles]);

  const handleAddBottle = async (bottle: Omit<Bottle, 'id'>, imageFile?: File) => {
    if (!user) return;

    const newBottle = await addBottleToSupabase(user.id, bottle, imageFile);
    if (newBottle) {
      loadBottles();
    } else {
      alert('Failed to add bottle. Please try again.');
    }
  };

  const handleUpdateBottle = async (bottle: Omit<Bottle, 'id'>, imageFile?: File) => {
    if (!user || !editingBottle) return;

    const success = await updateBottleInSupabase(user.id, editingBottle.id, bottle, imageFile);
    if (success) {
      loadBottles();
      setEditingBottle(undefined);
    } else {
      alert('Failed to update bottle. Please try again.');
    }
  };

  const handleDeleteBottle = async (id: string) => {
    if (!user) return;

    const success = await deleteBottleFromSupabase(user.id, id);
    if (success) {
      loadBottles();
      setDeleteConfirm(null);
    } else {
      alert('Failed to delete bottle. Please try again.');
    }
  };

  const handleEdit = (bottle: Bottle) => {
    setEditingBottle(bottle);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingBottle(undefined);
  };

  const handleFormSubmit = (bottle: Omit<Bottle, 'id'>, imageFile?: File) => {
    if (editingBottle) {
      handleUpdateBottle(bottle, imageFile);
    } else {
      handleAddBottle(bottle, imageFile);
    }
  };

  // Filter and sort bottles
  const filteredAndSortedBottles = bottles
    .filter((bottle) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        bottle.name.toLowerCase().includes(query) ||
        bottle.distillery.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime();
        case 'price':
          return b.retailPrice - a.retailPrice;
        case 'proof':
          return b.proof - a.proof;
        default:
          return 0;
      }
    });

  const totalValue = bottles.reduce((sum, bottle) => sum + bottle.retailPrice, 0);

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-whiskey-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Collection</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                <span>
                  {bottles.length} {bottles.length === 1 ? 'bottle' : 'bottles'}
                </span>
                <span>•</span>
                <span>Total value: ${totalValue.toFixed(2)}</span>
                {profile && (
                  <>
                    <span>•</span>
                    <button
                      onClick={() => router.push(`/users/${profile.username}/following`)}
                      className="font-medium hover:text-whiskey-600 transition-colors cursor-pointer hover:underline"
                    >
                      {followCounts.followingCount} following
                    </button>
                    <span>•</span>
                    <button
                      onClick={() => router.push(`/users/${profile.username}/followers`)}
                      className="font-medium hover:text-whiskey-600 transition-colors cursor-pointer hover:underline"
                    >
                      {followCounts.followerCount} {followCounts.followerCount === 1 ? 'follower' : 'followers'}
                    </button>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors shadow-sm font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Bottle
            </button>
          </div>

          {/* View Toggle */}
          <div className="mt-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setViewMode('dashboard')}
                className={`
                  pb-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${viewMode === 'dashboard'
                    ? 'border-whiskey-600 text-whiskey-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Dashboard
                </span>
              </button>
              <button
                onClick={() => setViewMode('collection')}
                className={`
                  pb-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${viewMode === 'collection'
                    ? 'border-whiskey-600 text-whiskey-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Collection
                </span>
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading your collection...</p>
            </div>
          </div>
        ) : viewMode === 'dashboard' ? (
          <Dashboard bottles={bottles} />
        ) : (
          <>
            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              {/* Search */}
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name or distillery..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500"
                />
              </div>

              {/* Sort */}
              <div className="sm:w-48">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500"
                >
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="price">Sort by Price</option>
                  <option value="proof">Sort by Proof</option>
                </select>
              </div>
            </div>

            {/* Bottle Grid */}
            {filteredAndSortedBottles.length === 0 ? (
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
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  {searchQuery ? 'No bottles found' : 'No bottles yet'}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  {searchQuery
                    ? 'Try adjusting your search criteria'
                    : 'Get started by adding your first bottle to the collection'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="mt-6 inline-flex items-center px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Your First Bottle
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedBottles.map((bottle) => (
                  <BottleCard
                    key={bottle.id}
                    bottle={bottle}
                    onEdit={() => handleEdit(bottle)}
                    onDelete={() => setDeleteConfirm(bottle.id)}
                    onAddToCollection={() => setSelectedBottleForCollection(bottle.id)}
                    onViewReviews={() => router.push(`/bottles/${bottle.id}`)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Form Modal */}
      <BottleForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        bottle={editingBottle}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this bottle? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteBottle(deleteConfirm)}
                className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Migration Prompt */}
      <MigrationPrompt />

      {/* Collection Selector Modal */}
      {selectedBottleForCollection && (
        <CollectionSelector
          bottleId={selectedBottleForCollection}
          onClose={() => setSelectedBottleForCollection(null)}
        />
      )}
    </main>
  );
}
