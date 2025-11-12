import React from 'react';
import { Step } from '../types';
import { STEPS_CONFIG } from '../constants';

interface StepIndicatorProps {
  currentStep: Step;
  onStepClick: (step: Step) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, onStepClick }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {STEPS_CONFIG.map((step, stepIdx) => (
          <li key={step.name} className={`relative ${stepIdx !== STEPS_CONFIG.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
            {stepIdx < currentStep ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-red-700" />
                </div>
                <button
                  type="button"
                  onClick={() => onStepClick(stepIdx)}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full bg-red-700 hover:bg-red-800 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  aria-label={`Voltar para a etapa ${step.name}`}
                >
                  <svg className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                  </svg>
                </button>
                 <button type="button" onClick={() => onStepClick(stepIdx)} className="absolute -bottom-6 text-center w-max -translate-x-1/2 left-1/2 text-xs font-medium text-gray-600 hover:text-red-700">{step.name}</button>
              </>
            ) : stepIdx === currentStep ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-gray-200" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-red-700 bg-white" aria-current="step">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-700" aria-hidden="true" />
                </div>
                <span className="absolute -bottom-6 text-center w-max -translate-x-1/2 left-1/2 text-xs font-semibold text-red-700">{step.name}</span>
              </>
            ) : (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-gray-200" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white">
                  <span className="h-2.5 w-2.5 rounded-full bg-transparent" aria-hidden="true" />
                </div>
                <span className="absolute -bottom-6 text-center w-max -translate-x-1/2 left-1/2 text-xs text-gray-500">{step.name}</span>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};