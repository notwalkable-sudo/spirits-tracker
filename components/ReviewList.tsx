'use client';

import React from 'react';
import type { ReviewWithUser } from '@/lib/supabase/reviews';

interface ReviewListProps {
  reviews: ReviewWithUser[];
  currentUserId?: string;
  onEdit?: (review: ReviewWithUser) => void;
  onDelete?: (reviewId: string) => void;
}

export default function ReviewList({
  reviews,
  currentUserId,
  onEdit,
  onDelete,
}: ReviewListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-600';
    if (rating >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg">
        <p className="text-gray-600">No reviews yet. Be the first to review this bottle!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => {
        const isOwnReview = currentUserId === review.user_id;

        return (
          <div
            key={review.id}
            className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {/* User Avatar */}
                <div className="w-10 h-10 rounded-full bg-whiskey-100 flex items-center justify-center">
                  <span className="text-whiskey-700 font-semibold">
                    {review.user?.username?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>

                {/* User Info */}
                <div>
                  <p className="font-semibold text-gray-900">
                    {review.user?.username || 'Anonymous'}
                    {isOwnReview && (
                      <span className="ml-2 text-xs text-whiskey-600 font-normal">(You)</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(review.created_at)}
                    {review.updated_at !== review.created_at && ' (edited)'}
                  </p>
                </div>
              </div>

              {/* Rating Badge */}
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${getRatingColor(review.rating)}`}>
                  {review.rating}
                </span>
                <span className="text-sm text-gray-500">/10</span>
              </div>
            </div>

            {/* Review Text */}
            {review.review_text && (
              <p className="text-gray-700 mb-3 whitespace-pre-wrap">{review.review_text}</p>
            )}

            {/* Action Buttons (only for own reviews) */}
            {isOwnReview && (onEdit || onDelete) && (
              <div className="flex gap-2 pt-3 border-t border-gray-200">
                {onEdit && (
                  <button
                    onClick={() => onEdit(review)}
                    className="px-3 py-1 text-sm text-whiskey-700 bg-whiskey-50 rounded-md hover:bg-whiskey-100 transition-colors"
                  >
                    Edit
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(review.id)}
                    className="px-3 py-1 text-sm text-red-700 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
