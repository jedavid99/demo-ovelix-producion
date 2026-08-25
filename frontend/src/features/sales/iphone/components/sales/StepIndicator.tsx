import React from 'react';
import { CheckCircle, ChevronRight } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  labels?: string[];
}

export const StepIndicator = ({ currentStep, onStepClick, labels }: StepIndicatorProps) => (
  <div className="flex items-center justify-center gap-2">
    {[1, 2, 3, 4].map((step, idx) => (
      <React.Fragment key={step}>
        <button
          onClick={() => currentStep >= step && onStepClick(step)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all ${
            currentStep >= step
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {currentStep > step ? <CheckCircle size={12} /> : step}
          {labels && labels[idx] && <span className="hidden sm:inline">{labels[idx]}</span>}
        </button>
        {idx < 3 && <ChevronRight size={12} className="text-muted-foreground shrink-0" />}
      </React.Fragment>
    ))}
  </div>
);
