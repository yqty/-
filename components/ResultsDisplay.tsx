import React from 'react';
import { GeneratedImage } from '../types';
import { ImageIcon } from './icons';

interface ResultsDisplayProps {
  isLoading: boolean;
  images: GeneratedImage[];
  error: string | null;
}

const SkeletonLoader: React.FC<{className?: string}> = ({className}) => (
  <div className={`rounded-lg bg-gray-700 animate-pulse ${className}`}></div>
);

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ isLoading, images, error }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-4 h-full">
        <SkeletonLoader className="col-span-1 row-span-1 aspect-square" />
        <SkeletonLoader className="col-span-1 row-span-2 aspect-[2/3]" />
        <SkeletonLoader className="col-span-1 row-span-1 aspect-square" />
      </div>
    );
  }

  if (images.length > 0) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-4 h-full">
        <div className="col-span-1 row-span-1">
            <img src={images[0].url} alt={images[0].label} className="w-full h-full object-cover rounded-lg shadow-md" />
            <p className="text-center text-sm mt-2 text-gray-400">{images[0].label}</p>
        </div>
         <div className="col-span-1 row-span-2">
            <img src={images[1].url} alt={images[1].label} className="w-full h-full object-cover rounded-lg shadow-md" />
            <p className="text-center text-sm mt-2 text-gray-400">{images[1].label}</p>
        </div>
         <div className="col-span-1 row-span-1">
            <img src={images[2].url} alt={images[2].label} className="w-full h-full object-cover rounded-lg shadow-md" />
            <p className="text-center text-sm mt-2 text-gray-400">{images[2].label}</p>
        </div>
      </div>
    );
  }
  
  if (!isLoading && images.length === 0 && !error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 border-2 border-dashed border-gray-700 rounded-lg p-8">
        <ImageIcon className="w-16 h-16 mb-4" />
        <h3 className="text-lg font-semibold text-gray-300">等待生成</h3>
        <p className="max-w-xs">您生成的图片将显示在这里。</p>
      </div>
    );
  }

  return null;
};
