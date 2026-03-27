import React from 'react';

const DashboardSkeleton = () => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Skeleton */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 p-6 space-y-8 animate-pulse">
        <div className="h-8 w-32 bg-gray-100 rounded-lg mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-10 bg-gray-50 rounded-xl w-full"></div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* TopNav Skeleton */}
        <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-gray-100 animate-pulse">
          <div className="h-9 w-64 bg-gray-50 rounded-full"></div>
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 bg-gray-50 rounded-full"></div>
            <div className="h-8 w-8 bg-gray-50 rounded-full"></div>
            <div className="h-8 w-32 bg-gray-50 rounded-lg ml-4"></div>
          </div>
        </header>

        {/* Content Skeleton */}
        <main className="flex-1 overflow-y-auto p-8 space-y-8 animate-pulse">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <div className="h-8 w-48 bg-gray-200 rounded-lg"></div>
              <div className="h-4 w-64 bg-gray-100 rounded-lg"></div>
            </div>
            <div className="h-10 w-32 bg-violet-100 rounded-xl"></div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 space-y-4">
                <div className="h-4 w-24 bg-gray-50 rounded"></div>
                <div className="h-8 w-32 bg-gray-100 rounded-lg"></div>
                <div className="h-3 w-40 bg-gray-50 rounded"></div>
              </div>
            ))}
          </div>

          {/* Large Section Case */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
              <div className="h-6 w-32 bg-gray-100 rounded"></div>
              <div className="h-64 bg-gray-50 rounded-xl w-full"></div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
              <div className="h-6 w-32 bg-gray-100 rounded"></div>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 bg-gray-50 rounded-xl w-full"></div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardSkeleton;
