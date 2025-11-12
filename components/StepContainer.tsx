
import React from 'react';

interface StepContainerProps {
  children: React.ReactNode;
}

export const StepContainer: React.FC<StepContainerProps> = ({ children }) => {
  return (
    <div className="mt-10 mb-6 bg-white p-6 sm:p-8 rounded-lg shadow-lg border border-gray-200">
      {children}
    </div>
  );
};
