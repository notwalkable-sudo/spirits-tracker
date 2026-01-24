'use client';

import React, { useMemo } from 'react';
import { Bottle } from '@/lib/types';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface DashboardProps {
  bottles: Bottle[];
}

const COLORS = [
  '#D97706', '#EA580C', '#DC2626', '#C026D3', '#9333EA',
  '#7C3AED', '#4F46E5', '#2563EB', '#0891B2', '#059669',
  '#65A30D', '#CA8A04', '#F59E0B', '#F97316', '#EF4444'
];

export default function Dashboard({ bottles }: DashboardProps) {
  const stats = useMemo(() => {
    if (bottles.length === 0) {
      return {
        totalBottles: 0,
        totalValue: 0,
        averagePrice: 0,
        averageRating: 0,
        ratedBottles: 0,
        mostExpensive: null,
        highestRated: null,
        typeBreakdown: [],
      };
    }

    const totalValue = bottles.reduce((sum, b) => sum + b.retailPrice, 0);
    const ratedBottles = bottles.filter(b => b.rating !== undefined && b.rating !== null);
    const averageRating = ratedBottles.length > 0
      ? ratedBottles.reduce((sum, b) => sum + (b.rating || 0), 0) / ratedBottles.length
      : 0;

    const mostExpensive = bottles.reduce((max, b) =>
      b.retailPrice > (max?.retailPrice || 0) ? b : max, bottles[0]
    );

    const highestRated = ratedBottles.length > 0
      ? ratedBottles.reduce((max, b) =>
          (b.rating || 0) > (max?.rating || 0) ? b : max, ratedBottles[0]
        )
      : null;

    // Calculate type breakdown for pie chart
    const typeCount: Record<string, number> = {};
    bottles.forEach(b => {
      const type = b.alcoholType || 'Unknown';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    const typeBreakdown = Object.entries(typeCount).map(([name, value]) => ({
      name,
      value,
      percentage: ((value / bottles.length) * 100).toFixed(1),
    }));

    return {
      totalBottles: bottles.length,
      totalValue,
      averagePrice: totalValue / bottles.length,
      averageRating,
      ratedBottles: ratedBottles.length,
      mostExpensive,
      highestRated,
      typeBreakdown,
    };
  }, [bottles]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  if (bottles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-whiskey-100 mb-4">
          <svg className="w-8 h-8 text-whiskey-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Bottles Yet</h3>
        <p className="text-gray-500 mb-6">Start building your collection by adding your first bottle!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Bottles */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bottles</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBottles}</p>
            </div>
            <div className="w-12 h-12 bg-whiskey-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-whiskey-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Value */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Collection Value</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{formatPrice(stats.totalValue)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Average Price */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Price</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{formatPrice(stats.averagePrice)}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'N/A'}
                {stats.averageRating > 0 && <span className="text-lg">/10</span>}
              </p>
              {stats.ratedBottles > 0 && (
                <p className="text-xs text-gray-500 mt-1">{stats.ratedBottles} rated</p>
              )}
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Highlights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        {stats.typeBreakdown.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Collection by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.typeBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.typeBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Highlights */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Collection Highlights</h3>
          <div className="space-y-4">
            {/* Most Expensive */}
            {stats.mostExpensive && (
              <div className="border-l-4 border-green-500 pl-4 py-2">
                <p className="text-sm font-medium text-gray-600">Most Expensive Bottle</p>
                <p className="text-lg font-bold text-gray-900">{stats.mostExpensive.name}</p>
                <p className="text-sm text-gray-500">{stats.mostExpensive.distillery}</p>
                <p className="text-lg font-semibold text-green-600 mt-1">
                  {formatPrice(stats.mostExpensive.retailPrice)}
                </p>
              </div>
            )}

            {/* Highest Rated */}
            {stats.highestRated && (
              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm font-medium text-gray-600">Highest Rated Bottle</p>
                <p className="text-lg font-bold text-gray-900">{stats.highestRated.name}</p>
                <p className="text-sm text-gray-500">{stats.highestRated.distillery}</p>
                <p className="text-lg font-semibold text-yellow-600 mt-1">
                  {stats.highestRated.rating}/10 ⭐
                </p>
              </div>
            )}

            {/* Type Breakdown List */}
            {stats.typeBreakdown.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-600 mb-2">By Type</p>
                <div className="space-y-1">
                  {stats.typeBreakdown.slice(0, 5).map((type, index) => (
                    <div key={type.name} className="flex justify-between items-center text-sm">
                      <span className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-gray-700">{type.name}</span>
                      </span>
                      <span className="font-medium text-gray-900">{type.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
