import React from 'react';

const TableSkeleton = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="glass-card overflow-hidden animate-pulse">
      {/* Header */}
      <div className="bg-gray-50/50 px-6 py-3 flex gap-6">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3 bg-gray-200/50 rounded-full flex-1" />
        ))}
      </div>
      {/* Rows */}
      <div className="divide-y divide-gray-100/10">
        {Array.from({ length: rows }).map((_, ri) => (
          <div key={ri} className="px-6 py-4 flex items-center gap-6">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-9 h-9 rounded-full bg-gray-200/50 flex-shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3 bg-gray-200/50 rounded-full w-3/4" />
                <div className="h-2.5 bg-gray-100/50 rounded-full w-1/2" />
              </div>
            </div>
            {Array.from({ length: cols - 1 }).map((_, ci) => (
              <div key={ci} className="flex-1">
                <div className="h-3 bg-gray-200/50 rounded-full w-2/3" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableSkeleton;
