'use client';

import React, { useState } from 'react';

interface PostFormProps {
  onSubmit: (content: string) => Promise<void>;
}

export default function PostForm({ onSubmit }: PostFormProps) {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const maxLength = 500;
  const remainingChars = maxLength - content.length;
  const isValid = content.trim().length > 0 && content.length <= maxLength;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValid) {
      if (content.trim().length === 0) {
        setError('Post cannot be empty');
      } else {
        setError('Post exceeds 500 character limit');
      }
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(content);
      setContent(''); // Clear form on success
    } catch (err) {
      console.error('Error creating post:', err);
      setError('Failed to create post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Share an update</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-whiskey-500 resize-none"
            placeholder="What's on your mind? Share your thoughts about whiskey, your latest find, or anything else..."
            disabled={submitting}
          />
          <div className="flex items-center justify-between mt-2">
            <div>
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
            </div>
            <p
              className={`text-sm ${
                remainingChars < 0
                  ? 'text-red-600 font-semibold'
                  : remainingChars < 50
                  ? 'text-amber-600'
                  : 'text-gray-500'
              }`}
            >
              {remainingChars} characters remaining
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !isValid}
            className="px-6 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
}
