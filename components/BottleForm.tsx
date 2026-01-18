'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import { Bottle } from '@/lib/types';
import ImageUpload from './ImageUpload';

interface BottleFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bottle: Omit<Bottle, 'id'>) => void;
  bottle?: Bottle;
}

export default function BottleForm({ isOpen, onClose, onSubmit, bottle }: BottleFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    distillery: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    retailPrice: '',
    proof: '',
    imageBase64: undefined as string | undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (bottle) {
      setFormData({
        name: bottle.name,
        distillery: bottle.distillery,
        purchaseDate: bottle.purchaseDate.split('T')[0],
        retailPrice: bottle.retailPrice.toString(),
        proof: bottle.proof.toString(),
        imageBase64: bottle.imageBase64,
      });
    } else {
      setFormData({
        name: '',
        distillery: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        retailPrice: '',
        proof: '',
        imageBase64: undefined,
      });
    }
    setErrors({});
  }, [bottle, isOpen]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.distillery.trim()) {
      newErrors.distillery = 'Distillery is required';
    }

    if (!formData.retailPrice) {
      newErrors.retailPrice = 'Retail price is required';
    } else if (isNaN(Number(formData.retailPrice)) || Number(formData.retailPrice) < 0) {
      newErrors.retailPrice = 'Please enter a valid price';
    }

    if (!formData.proof) {
      newErrors.proof = 'Proof is required';
    } else if (isNaN(Number(formData.proof)) || Number(formData.proof) < 0 || Number(formData.proof) > 200) {
      newErrors.proof = 'Please enter a valid proof (0-200)';
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = 'Purchase date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      distillery: formData.distillery.trim(),
      purchaseDate: formData.purchaseDate,
      retailPrice: Number(formData.retailPrice),
      proof: Number(formData.proof),
      imageBase64: formData.imageBase64,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {bottle ? 'Edit Bottle' : 'Add New Bottle'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Bottle Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., Eagle Rare 10 Year"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="distillery" className="block text-sm font-medium text-gray-700 mb-1">
              Distillery *
            </label>
            <input
              type="text"
              id="distillery"
              value={formData.distillery}
              onChange={(e) => setFormData({ ...formData, distillery: e.target.value })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 ${
                errors.distillery ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., Buffalo Trace"
            />
            {errors.distillery && <p className="mt-1 text-sm text-red-600">{errors.distillery}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="purchaseDate" className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Date *
              </label>
              <input
                type="date"
                id="purchaseDate"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 ${
                  errors.purchaseDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.purchaseDate && <p className="mt-1 text-sm text-red-600">{errors.purchaseDate}</p>}
            </div>

            <div>
              <label htmlFor="retailPrice" className="block text-sm font-medium text-gray-700 mb-1">
                Retail Price ($) *
              </label>
              <input
                type="number"
                id="retailPrice"
                step="0.01"
                value={formData.retailPrice}
                onChange={(e) => setFormData({ ...formData, retailPrice: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 ${
                  errors.retailPrice ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.retailPrice && <p className="mt-1 text-sm text-red-600">{errors.retailPrice}</p>}
            </div>

            <div>
              <label htmlFor="proof" className="block text-sm font-medium text-gray-700 mb-1">
                Proof *
              </label>
              <input
                type="number"
                id="proof"
                step="0.1"
                value={formData.proof}
                onChange={(e) => setFormData({ ...formData, proof: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-whiskey-500 focus:border-whiskey-500 ${
                  errors.proof ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., 90"
              />
              {errors.proof && <p className="mt-1 text-sm text-red-600">{errors.proof}</p>}
            </div>
          </div>

          <ImageUpload
            value={formData.imageBase64}
            onChange={(base64) => setFormData({ ...formData, imageBase64: base64 })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-whiskey-600 rounded-md hover:bg-whiskey-700 transition-colors"
            >
              {bottle ? 'Update Bottle' : 'Add Bottle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
