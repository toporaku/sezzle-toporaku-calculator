import React, { useEffect } from 'react';
import { HistoryItem } from '../types/calculator';
import { Clock, Trash2, X } from 'lucide-react';

interface HistoryDrawerProps {
  isOpen: boolean;
  history: HistoryItem[];
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

// @spec CALC-FE-014, CALC-FE-015, CALC-FE-016
export const HistoryDrawer: React.FC<HistoryDrawerProps> = React.memo(({
  isOpen,
  history,
  onClose,
  onSelect,
  onClear,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        e.stopPropagation(); // prevent calculator from handling all clear
      }
    };
    // Use capture phase so we get the event before the main document listener
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Calculation History"
      className="absolute inset-0 z-20 bg-slate-900/95 backdrop-blur-md rounded-3xl p-5 flex flex-col justify-between border border-slate-700/60 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2 text-slate-200 font-semibold">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Calculation History</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close history"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* History Items List */}
      <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-2.5 max-h-[380px]">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12 text-center text-sm">
            <Clock className="w-8 h-8 stroke-1 mb-2 opacity-40" />
            <p>No calculation history yet</p>
            <p className="text-xs text-slate-600 mt-1">Calculations will appear here</p>
          </div>
        ) : (
          history.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelect(item)}
              aria-label={`Recall calculation ${item.expression}`}
              className="w-full text-right p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/40 hover:border-amber-500/40 transition-all group flex flex-col items-end"
            >
              <span className="text-xs text-slate-400 font-mono group-hover:text-slate-300">
                {item.expression}
              </span>
              <span className="text-lg font-bold font-mono text-amber-400 group-hover:text-amber-300">
                {item.result}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5">{item.timestamp}</span>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      {history.length > 0 && (
        <div className="pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClear}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All History
          </button>
        </div>
      )}
    </div>
  );
});
