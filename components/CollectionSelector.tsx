'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  getUserCollections,
  getCollectionsForBottle,
  addBottleToCollection,
  removeBottleFromCollection,
} from '@/lib/supabase/collections';
import type { Collection } from '@/lib/types';

interface CollectionSelectorProps {
  bottleId: string;
  onClose: () => void;
}

export default function CollectionSelector({ bottleId, onClose }: CollectionSelectorProps) {
  const { user } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [bottleCollections, setBottleCollections] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, bottleId]);

  const loadData = async () => {
    if (!user) return;

    setLoading(true);

    const [allCollections, currentCollections] = await Promise.all([
      getUserCollections(user.id),
      getCollectionsForBottle(bottleId, user.id),
    ]);

    setCollections(allCollections);
    setBottleCollections(new Set(currentCollections.map((c) => c.id)));
    setLoading(false);
  };

  const handleToggleCollection = async (collectionId: string, isInCollection: boolean) => {
    setUpdating(collectionId);

    const success = isInCollection
      ? await removeBottleFromCollection(collectionId, bottleId)
      : await addBottleToCollection(collectionId, bottleId);

    if (success) {
      // Update local state
      const newSet = new Set(bottleCollections);
      if (isInCollection) {
        newSet.delete(collectionId);
      } else {
        newSet.add(collectionId);
      }
      setBottleCollections(newSet);
    } else {
      alert('Failed to update collection');
    }

    setUpdating(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Add to Collection</h2>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whiskey-600"></div>
          </div>
        ) : collections.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">You don&apos;t have any collections yet.</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-2 mb-6 max-h-96 overflow-y-auto">
              {collections.map((collection) => {
                const isInCollection = bottleCollections.has(collection.id);
                const isUpdating = updating === collection.id;

                return (
                  <button
                    key={collection.id}
                    onClick={() => handleToggleCollection(collection.id, isInCollection)}
                    disabled={isUpdating}
                    className={`
                      w-full flex items-center justify-between p-4 rounded-md border-2 transition-all
                      ${
                        isInCollection
                          ? 'border-whiskey-600 bg-whiskey-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }
                      ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900">{collection.name}</h3>
                      {collection.description && (
                        <p className="text-sm text-gray-600 mt-1">{collection.description}</p>
                      )}
                    </div>

                    {isUpdating ? (
                      <div className="w-5 h-5 border-2 border-whiskey-600 border-t-transparent rounded-full animate-spin ml-3"></div>
                    ) : isInCollection ? (
                      <svg
                        className="w-6 h-6 text-whiskey-600 ml-3"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-6 h-6 text-gray-400 ml-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Done
            </button>
          </>
        )}
      </div>
    </div>
  );
}
