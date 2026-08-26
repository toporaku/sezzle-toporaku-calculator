import React, { useState, useEffect } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { HistoryDrawer } from './HistoryDrawer';
import { ErrorBanner } from './ErrorBanner';
import { History, Activity, Sparkles } from 'lucide-react';
import { checkHealth } from '../services/api';

export const Calculator: React.FC = () => {
  const {
    state,
    handleDigit,
    handleDecimal,
    handleToggleSign,
    handleBackspace,
    handleOperation,
    handleUnary,
    handleEquals,
    handleClear,
    handleAllClear,
    loadHistoryItem,
    clearHistory,
    toggleHistory,
    clearError,
  } = useCalculator();

  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);

  // Poll backend health status
  // @spec CALC-FE-021
  useEffect(() => {
    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const verifyHealth = async () => {
      if (document.visibilityState === 'visible') {
        const healthy = await checkHealth();
        if (mounted) setIsBackendHealthy(healthy);
      }
      timeoutId = setTimeout(verifyHealth, 15000);
    };

    verifyHealth();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timeoutId);
        verifyHealth();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="relative w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl shadow-black/50 overflow-hidden transition-all">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">OmniCalc</h1>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBackendHealthy === null
                    ? 'bg-slate-500'
                    : isBackendHealthy
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
              <span>{isBackendHealthy ? 'API Connected' : isBackendHealthy === false ? 'API Offline' : 'Connecting...'}</span>
            </div>
          </div>
        </div>

        {/* History Toggle Button */}
        <button
          type="button"
          onClick={toggleHistory}
          aria-label="Toggle history"
          className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors border border-slate-800"
        >
          <History className="w-5 h-5" />
          {state.history.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
              {state.history.length > 9 ? '9+' : state.history.length}
            </span>
          )}
        </button>
      </div>

      {/* Error Banner */}
      <ErrorBanner error={state.error} onDismiss={clearError} />

      {/* Screen Display */}
      <Display
        expression={state.displayExpression}
        currentInput={state.currentInput}
        isLoading={state.isLoading}
      />

      {/* Keypad */}
      <Keypad
        onDigit={handleDigit}
        onDecimal={handleDecimal}
        onToggleSign={handleToggleSign}
        onBackspace={handleBackspace}
        onOperation={handleOperation}
        onUnary={handleUnary}
        onEquals={handleEquals}
        onClear={handleClear}
        onAllClear={handleAllClear}
        pendingOperation={state.pendingOperation}
        isLoading={state.isLoading}
      />

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        isOpen={state.isHistoryOpen}
        history={state.history}
        onClose={toggleHistory}
        onSelect={loadHistoryItem}
        onClear={clearHistory}
      />

      {/* Footer info badge */}
      <div className="mt-4 pt-3 border-t border-slate-800/50 flex items-center justify-between text-[11px] text-slate-500">
        <span>Keyboard shortcuts enabled</span>
        <span className="flex items-center gap-1">
          <Activity className="w-3 h-3 text-amber-500" /> Go + React
        </span>
      </div>
    </div>
  );
};
