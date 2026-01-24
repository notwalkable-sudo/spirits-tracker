'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import SignUpForm from '@/components/auth/SignUpForm';

type AuthMode = 'login' | 'signup';

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whiskey-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't show auth forms if already logged in
  if (user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-whiskey-50 via-white to-whiskey-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left side - Branding */}
            <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Spirit Tracker
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Track, share, and discover amazing spirits with friends
              </p>

              <div className="space-y-4 text-left">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-whiskey-600 flex-shrink-0 mt-1"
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
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Track Your Collection
                    </h3>
                    <p className="text-gray-600">
                      Keep a digital record of all your bottles with photos, ratings, and notes
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-whiskey-600 flex-shrink-0 mt-1"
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
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Share with Friends
                    </h3>
                    <p className="text-gray-600">
                      Follow other collectors and share your favorite bottles and collections
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-whiskey-600 flex-shrink-0 mt-1"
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
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Read & Write Reviews
                    </h3>
                    <p className="text-gray-600">
                      See what others think and share your own tasting notes
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Auth Form */}
            <div className="bg-white rounded-lg shadow-xl p-8">
              {mode === 'login' ? (
                <LoginForm onSwitchToSignUp={() => setMode('signup')} />
              ) : (
                <SignUpForm onSwitchToLogin={() => setMode('login')} />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
