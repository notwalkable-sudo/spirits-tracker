'use client';

import React, { useState, useEffect } from 'react';
import {
  migrateBottles,
  skipMigration,
  isMigrationCompleted,
  type MigrationProgress,
} from '@/lib/migration/migrate';
import { useAuth } from '@/contexts/AuthContext';

export default function MigrationPrompt() {
  const { user } = useAuth();
  const [showPrompt, setShowPrompt] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [progress, setProgress] = useState<MigrationProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check if we need to show the migration prompt
    if (user && !isMigrationCompleted()) {
      // Check if there are bottles in localStorage
      const bottlesData = localStorage.getItem('spirits-collection');
      if (bottlesData) {
        try {
          const bottles = JSON.parse(bottlesData);
          if (Array.isArray(bottles) && bottles.length > 0) {
            setShowPrompt(true);
          }
        } catch (error) {
          console.error('Error checking localStorage:', error);
        }
      }
    }
  }, [user]);

  const handleMigrate = async () => {
    if (!user) return;

    setMigrating(true);
    setError(null);

    try {
      const result = await migrateBottles(user.id, setProgress);

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          setShowPrompt(false);
          // Reload the page to show migrated bottles
          window.location.reload();
        }, 2000);
      } else {
        setError(
          `Migration completed with ${result.failed} error(s). ${result.errors.join(', ')}`
        );
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Migration failed'
      );
    } finally {
      setMigrating(false);
    }
  };

  const handleSkip = () => {
    skipMigration();
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-lg w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Migrate Your Collection
        </h2>

        {!migrating && !success && (
          <>
            <p className="text-gray-600 mb-6">
              We detected bottles in your local storage. Would you like to migrate them to your online account?
              This will upload your bottles and images to the cloud, making them accessible from anywhere.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
              <div className="flex gap-2">
                <svg
                  className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">What happens during migration:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Your local bottles will be uploaded to Supabase</li>
                    <li>Images will be stored in cloud storage</li>
                    <li>A backup will be kept in local storage</li>
                    <li>This may take a few moments</li>
                  </ul>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={handleSkip}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={handleMigrate}
                className="px-4 py-2 text-white bg-whiskey-600 rounded-md hover:bg-whiskey-700 transition-colors"
              >
                Migrate Now
              </button>
            </div>
          </>
        )}

        {migrating && progress && (
          <div>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>
                  Migrating {progress.completed} of {progress.total} bottles
                </span>
                <span>
                  {Math.round((progress.completed / progress.total) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-whiskey-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(progress.completed / progress.total) * 100}%`,
                  }}
                ></div>
              </div>
            </div>

            {progress.current && (
              <p className="text-sm text-gray-600 mb-4">
                Currently migrating: <span className="font-medium">{progress.current}</span>
              </p>
            )}

            {progress.failed > 0 && (
              <p className="text-sm text-yellow-600">
                {progress.failed} bottle(s) failed to migrate
              </p>
            )}

            <div className="flex items-center justify-center mt-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whiskey-600"></div>
            </div>
          </div>
        )}

        {success && (
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Migration Complete!
            </h3>
            <p className="text-gray-600">
              Your bottles have been successfully migrated to the cloud.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
