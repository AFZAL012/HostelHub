import React from 'react';

const CardSkeleton = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="h-5 bg-gray-200/50 rounded-full w-24" />
            <div className="h-5 bg-gray-100/50 rounded-full w-16" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <div className="h-3 bg-gray-200/50 rounded-full w-16" />
              <div className="h-3 bg-gray-100/50 rounded-full w-20" />
            </div>
            <div className="flex justify-between">
              <div className="h-3 bg-gray-200/50 rounded-full w-12" />
              <div className="h-3 bg-gray-100/50 rounded-full w-16" />
            </div>
            <div className="flex justify-between">
              <div className="h-3 bg-gray-200/50 rounded-full w-20" />
              <div className="h-3 bg-gray-100/50 rounded-full w-12" />
            </div>
          </div>
          <div className="mt-4 h-2 bg-gray-100/50 rounded-full" />
        </div>
      ))}
    </div>
  );
};

export default CardSkeleton;
