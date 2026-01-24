'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getAnyBottleById } from '@/lib/supabase/bottles';
import {
  getBottleReviews,
  getUserReview,
  createReview,
  updateReview,
  deleteReview,
  getAverageRating,
  getReviewCount,
} from '@/lib/supabase/reviews';
import type { Bottle } from '@/lib/types';
import type { ReviewWithUser } from '@/lib/supabase/reviews';
import ReviewList from '@/components/ReviewList';
import ReviewForm from '@/components/ReviewForm';

export default function BottleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const bottleId = params.id as string;

  const [bottle, setBottle] = useState<Bottle | null>(null);
  const [reviews, setReviews] = useState<ReviewWithUser[]>([]);
  const [userReview, setUserReview] = useState<ReviewWithUser | null>(null);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadBottleAndReviews();
    }
  }, [user, bottleId]);

  const loadBottleAndReviews = async () => {
    if (!user) return;

    setLoading(true);

    // Load bottle data (can be any user's bottle)
    const foundBottle = await getAnyBottleById(bottleId);

    if (!foundBottle) {
      router.push('/');
      return;
    }

    setBottle(foundBottle);

    // Load reviews data
    const [allReviews, myReview, avgRating, count] = await Promise.all([
      getBottleReviews(bottleId),
      getUserReview(bottleId, user.id),
      getAverageRating(bottleId),
      getReviewCount(bottleId),
    ]);

    setReviews(allReviews);
    setUserReview(myReview);
    setAverageRating(avgRating);
    setReviewCount(count);
    setLoading(false);
  };

  const handleSubmitReview = async (rating: number, reviewText: string) => {
    if (!user) return;

    if (userReview) {
      // Update existing review
      const success = await updateReview(userReview.id, user.id, rating, reviewText);
      if (success) {
        await loadBottleAndReviews();
      } else {
        alert('Failed to update review');
      }
    } else {
      // Create new review
      const newReview = await createReview(user.id, bottleId, rating, reviewText);
      if (newReview) {
        await loadBottleAndReviews();
      } else {
        alert('Failed to create review');
      }
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!user) return;

    const success = await deleteReview(reviewId, user.id);
    if (success) {
      await loadBottleAndReviews();
      setDeleteConfirm(null);
    } else {
      alert('Failed to delete review');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading bottle details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!bottle) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.push('/')}
          className="mb-6 text-whiskey-600 hover:text-whiskey-700 font-medium flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Collection
        </button>

        {/* Bottle Details Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          <div className="md:flex">
            {/* Image */}
            <div className="md:w-1/3 bg-gradient-to-br from-whiskey-100 to-whiskey-200">
              {bottle.imageBase64 ? (
                <img
                  src={bottle.imageBase64}
                  alt={bottle.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-64 md:h-full flex items-center justify-center">
                  <svg
                    className="w-32 h-32 text-whiskey-300"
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
                </div>
              )}
            </div>

            {/* Details */}
            <div className="md:w-2/3 p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{bottle.name}</h1>
              <p className="text-xl text-gray-600 mb-4">{bottle.distillery}</p>

              {/* Rating Summary */}
              {averageRating && (
                <div className="mb-4 p-4 bg-whiskey-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-bold text-whiskey-700">
                      {averageRating}
                    </span>
                    <div>
                      <p className="text-sm text-gray-600">Average Rating</p>
                      <p className="text-xs text-gray-500">
                        {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Specs */}
              <div className="space-y-2 mb-6">
                {bottle.alcoholType && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-semibold text-gray-900">{bottle.alcoholType}</span>
                  </div>
                )}
                {bottle.bottleSize && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Size:</span>
                    <span className="font-semibold text-gray-900">{bottle.bottleSize}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Proof:</span>
                  <span className="font-semibold text-gray-900">{bottle.proof}°</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-semibold text-whiskey-700">
                    {formatPrice(bottle.retailPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Purchased:</span>
                  <span className="font-medium text-gray-700">
                    {formatDate(bottle.purchaseDate)}
                  </span>
                </div>
              </div>

              {/* Review Button */}
              <button
                onClick={() => setShowReviewForm(true)}
                className="w-full px-4 py-3 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors font-medium"
              >
                {userReview ? 'Edit My Review' : 'Write a Review'}
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Reviews ({reviewCount})
          </h2>

          <ReviewList
            reviews={reviews}
            currentUserId={user?.id}
            onEdit={() => setShowReviewForm(true)}
            onDelete={(reviewId) => setDeleteConfirm(reviewId)}
          />
        </div>
      </div>

      {/* Review Form Modal */}
      <ReviewForm
        isOpen={showReviewForm}
        onClose={() => setShowReviewForm(false)}
        onSubmit={handleSubmitReview}
        existingReview={userReview}
        bottleName={bottle.name}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Review</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete your review? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteReview(deleteConfirm)}
                className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
