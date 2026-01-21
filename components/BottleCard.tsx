'use client';

import React from 'react';
import { Bottle } from '@/lib/types';

interface BottleCardProps {
  bottle: Bottle;
  onEdit: () => void;
  onDelete: () => void;
}

export default function BottleCard({ bottle, onEdit, onDelete }: BottleCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-whiskey-100 to-whiskey-200">
        {bottle.imageBase64 ? (
          <img
            src={bottle.imageBase64}
            alt={bottle.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              className="w-20 h-20 text-whiskey-300"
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

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-1 truncate" title={bottle.name}>
          {bottle.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3 truncate" title={bottle.distillery}>
          {bottle.distillery}
        </p>

        <div className="space-y-2 mb-4">
          {bottle.alcoholType && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Type:</span>
              <span className="font-semibold text-gray-900">{bottle.alcoholType}</span>
            </div>
          )}
          {bottle.bottleSize && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Size:</span>
              <span className="font-semibold text-gray-900">{bottle.bottleSize}</span>
            </div>
          )}
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">Proof:</span>
            <span className="font-semibold text-gray-900">{bottle.proof}°</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">Price:</span>
            <span className="font-semibold text-whiskey-700">{formatPrice(bottle.retailPrice)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">Purchased:</span>
            <span className="font-medium text-gray-700">{formatDate(bottle.purchaseDate)}</span>
          </div>
          {bottle.rating && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Rating:</span>
              <span className="font-semibold text-whiskey-600">{bottle.rating}/10 ⭐</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-3 border-t border-gray-200">
          <button
            onClick={onEdit}
            className="flex-1 px-3 py-2 text-sm font-medium text-whiskey-700 bg-whiskey-50 rounded-md hover:bg-whiskey-100 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="flex-1 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
