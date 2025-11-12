
import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center space-x-2">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-red-700 border-t-transparent"></div>
    <span className="text-gray-700 font-medium">Processando...</span>
  </div>
);
