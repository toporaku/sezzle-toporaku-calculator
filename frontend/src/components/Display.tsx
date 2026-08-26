import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check, Loader2 } from 'lucide-react';

interface DisplayProps {
  expression: string;
  currentInput: string;
  isLoading: boolean;
}

// Adjust font size based on input length
const getFontSize = (text: string) => {
  if (text.length > 12) return 'text-2xl sm:text-3xl';
  if (text.length > 8) return 'text-3xl sm:text-4xl';
  return 'text-4xl sm:text-5xl';
};

export const Display: React.FC<DisplayProps> = React.memo(({
  expression,
  currentInput,
  isLoading,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // @spec CALC-FE-017
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentInput);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="relative bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 mb-4 shadow-inner flex flex-col justify-between min-h-[120px] transition-all">
      {/* Top line: expression history & loading indicator */}
      <div className="flex items-center justify-between text-slate-400 text-sm font-mono min-h-[20px] overflow-hidden">
        <span className="truncate" title={expression}>
          {expression || '\u00A0'}
        </span>
        {isLoading && (
          <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold animate-pulse ml-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Computing...
          </span>
        )}
      </div>

      {/* Main line: current buffer & copy button */}
      <div className="flex items-end justify-between gap-2 mt-2">
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy result"
          title="Copy to clipboard"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800/60 transition-colors focus:outline-none focus:ring-1 focus:ring-amber-500"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>

        <div
          data-testid="main-display"
          className={`font-mono font-bold tracking-tight text-white overflow-x-auto text-right whitespace-nowrap scrollbar-none transition-all ${getFontSize(
            currentInput
          )}`}
        >
          {currentInput}
        </div>
      </div>
    </div>
  );
});
