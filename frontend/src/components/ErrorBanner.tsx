import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface ErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}

// @spec CALC-FE-012
export const ErrorBanner: React.FC<ErrorBannerProps> = React.memo(({ error, onDismiss }) => {
  if (!error) return null;

  return (
    <div 
      role="alert" 
      aria-live="assertive"
      className="mb-4 bg-rose-500/15 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl flex items-center justify-between text-sm animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex items-center gap-2 overflow-hidden">
        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
        <span className="truncate font-medium">{error}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="text-rose-400 hover:text-rose-200 p-1 rounded-lg hover:bg-rose-500/20 transition-colors shrink-0 ml-2"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
});
