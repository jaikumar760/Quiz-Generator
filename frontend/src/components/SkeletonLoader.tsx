import React from 'react';
import clsx from 'clsx';

interface SkeletonLoaderProps {
  className?: string;
  rows?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ className, rows = 1 }) => {
  return (
    <div className={className}>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={clsx(
            'animate-pulse bg-gray-200 dark:bg-gray-700 rounded',
            index > 0 && 'mt-2'
          )}
          style={{ height: '1rem' }}
        />
      ))}
    </div>
  );
};

export default SkeletonLoader;