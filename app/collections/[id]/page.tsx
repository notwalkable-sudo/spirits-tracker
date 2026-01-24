'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  getCollectionById,
  getCollectionBottles,
  removeBottleFromCollection,
  updateCollection,
} from '@/lib/supabase/collections';
import { getUserBottles } from '@/lib/supabase/bottles';
import type { Collection, Bottle } from '@/lib/types';
import BottleCard from '@/components/BottleCard';

export default function CollectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const collectionId = params.id as string;

  const [collection, setCollection] = useState<Collection | null>(null);
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [allUserBottles, setAllUserBottles] = useState<Bottle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddBottles, setShowAddBottles] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    isPublic: false,
  });

  useEffect(() => {
    if (user) {
      loadCollection();
    }
  }, [user, collectionId]);

  const loadCollection = async () => {
    if (!user) return;

    setLoading(true);

    const [collectionData, bottlesData] = await Promise.all([
      getCollectionById(collectionId, user.id),
      getCollectionBottles(collectionId),
    ]);

    if (!collectionData) {
      router.push('/collections');
      return;
    }

    setCollection(collectionData);
    setBottles(bottlesData);
    setEditForm({
      name: collectionData.name,
      description: collectionData.description || '',
      isPublic: collectionData.is_public,
    });

    setLoading(false);
  };

  const loadUserBottles = async () => {
    if (!user) return;
    const userBottles = await getUserBottles(user.id);
    // Filter out bottles already in this collection
    const bottleIds = new Set(bottles.map((b) => b.id));
    const availableBottles = userBottles.filter((b) => !bottleIds.has(b.id));
    setAllUserBottles(availableBottles);
  };

  const handleRemoveBottle = async (bottleId: string) => {
    const success = await removeBottleFromCollection(collectionId, bottleId);
    if (success) {
      await loadCollection();
    } else {
      alert('Failed to remove bottle from collection');
    }
  };

  const handleUpdateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const success = await updateCollection(collectionId, user.id, {
      name: editForm.name,
      description: editForm.description || null,
      is_public: editForm.isPublic,
    });

    if (success) {
      await loadCollection();
      setShowEditModal(false);
    } else {
      alert('Failed to update collection');
    }
  };

  const totalValue = bottles.reduce((sum, bottle) => sum + bottle.retailPrice, 0);

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading collection...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!collection) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-whiskey-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{collection.name}</h1>
                {collection.is_public && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                    Public
                  </span>
                )}
              </div>

              {collection.description && (
                <p className="text-gray-600 mb-4">{collection.description}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>
                  {bottles.length} {bottles.length === 1 ? 'bottle' : 'bottles'}
                </span>
                {bottles.length > 0 && (
                  <>
                    <span>•</span>
                    <span>Total value: ${totalValue.toFixed(2)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-3 ml-6">
              <button
                onClick={() => setShowEditModal(true)}
                className="px-4 py-2 text-whiskey-700 bg-whiskey-50 rounded-md hover:bg-whiskey-100 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={async () => {
                  await loadUserBottles();
                  setShowAddBottles(true);
                }}
                className="px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
              >
                Add Bottles
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <h3 className="mt-4 text-lg font-medium text-gray-900">No bottles in this collection</h3>
            <p className="mt-2 text-sm text-gray-500">Add bottles to start building your collection</p>
            <button
              onClick={async () => {
                await loadUserBottles();
                setShowAddBottles(true);
              }}
              className="mt-6 px-6 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
            >
              Add Bottles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bottles.map((bottle) => (
              <div key={bottle.id} className="relative">
                <BottleCard
                  bottle={bottle}
                  onEdit={() => router.push('/')}
                  onDelete={() => {}}
                  readOnly={true}
                />
                <button
                  onClick={() => handleRemoveBottle(bottle.id)}
                  className="absolute top-2 right-2 px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors shadow-lg"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Back to Collections */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/collections')}
            className="text-whiskey-600 hover:text-whiskey-700 font-medium"
          >
            ← Back to Collections
          </button>
        </div>
      </div>

      {/* Edit Collection Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Edit Collection</h2>

            <form onSubmit={handleUpdateCollection} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Collection Name *
                </label>
                <input
                  id="name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-whiskey-500"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-whiskey-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  id="isPublic"
                  type="checkbox"
                  checked={editForm.isPublic}
                  onChange={(e) => setEditForm({ ...editForm, isPublic: e.target.checked })}
                  className="w-4 h-4 text-whiskey-600 border-gray-300 rounded focus:ring-whiskey-500"
                />
                <label htmlFor="isPublic" className="ml-2 text-sm text-gray-700">
                  Make this collection public
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Bottles Modal - Will be implemented in CollectionSelector component */}
      {showAddBottles && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Add Bottles to Collection</h2>

            {allUserBottles.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">All your bottles are already in this collection!</p>
                <button
                  onClick={() => setShowAddBottles(false)}
                  className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-600 mb-4">
                  This feature will be fully implemented with the Collection Selector component
                </p>
                <button
                  onClick={() => setShowAddBottles(false)}
                  className="px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
