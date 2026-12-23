/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calculator, Check, FlaskConical, History, Menu, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalculatorDisplay } from './components/CalculatorDisplay';
import { CalculatorKeypad } from './components/CalculatorKeypad';
import { HistoryTape } from './components/HistoryTape';
import { ScientificKeypad } from './components/ScientificKeypad';
import {
  AngleMode,
  applyPercent,
  applyUnaryOp,
  backspace,
  CalcState,
  chooseOperator,
  clearAll,
  clearEntry,
  evaluate,
  HistoryEntry,
  INITIAL_CALC_STATE,
  inputDecimal,
  inputDigit,
  insertConstant,
  numberToRawString,
  Operator,
  toggleSign,
  UnaryOp,
} from './utils/arithmetic';

type CalcMode = 'standard' | 'scientific';

const HISTORY_STORAGE_KEY = 'calco_history_v1';
const THEME_STORAGE_KEY = 'calco_theme_v1';
const MODE_STORAGE_KEY = 'calco_mode_v1';
const ANGLE_STORAGE_KEY = 'calco_angle_v1';
const MAX_HISTORY_ITEMS = 50;

function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadTheme(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

function loadMode(): CalcMode {
  try {
    return window.localStorage.getItem(MODE_STORAGE_KEY) === 'scientific' ? 'scientific' : 'standard';
  } catch {
    return 'standard';
  }
}

function loadAngleMode(): AngleMode {
  try {
    return window.localStorage.getItem(ANGLE_STORAGE_KEY) === 'rad' ? 'rad' : 'deg';
  } catch {
    return 'deg';
  }
}

export default function App() {
  const [state, setState] = useState<CalcState>(INITIAL_CALC_STATE);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [isDark, setIsDark] = useState<boolean>(loadTheme);
  const [mode, setMode] = useState<CalcMode>(loadMode);
  const [angleMode, setAngleMode] = useState<AngleMode>(loadAngleMode);
  const [secondMode, setSecondMode] = useState(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Persist mode, angle unit, and history locally
  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, [mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ANGLE_STORAGE_KEY, angleMode);
    } catch {
      // Ignore storage errors
    }
  }, [angleMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  // Close mode menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const appendHistory = useCallback((entry: HistoryEntry | null) => {
    if (!entry) return;
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, []);

  const handleDigit = useCallback((digit: string) => {
    setState((prev) => inputDigit(prev, digit));
  }, []);

  const handleDecimal = useCallback(() => {
    setState((prev) => inputDecimal(prev));
  }, []);

  const handleBackspace = useCallback(() => {
    setState((prev) => backspace(prev));
  }, []);

  const handleClear = useCallback(() => {
    setState((prev) => clearEntry(prev));
  }, []);

  const handleAllClear = useCallback(() => {
    setState(clearAll());
  }, []);

  const handlePercent = useCallback(() => {
    setState((prev) => applyPercent(prev));
  }, []);

  const handleToggleSign = useCallback(() => {
    setState((prev) => toggleSign(prev));
  }, []);

  const handleOperator = useCallback(
    (op: Operator) => {
      const result = chooseOperator(state, op);
      setState(result.state);
      if (result.entry) {
        appendHistory(result.entry);
      }
    },
    [state, appendHistory]
  );

  const handleEquals = useCallback(() => {
    const result = evaluate(state);
    setState(result.state);
    if (result.entry) {
      appendHistory(result.entry);
    }
  }, [state, appendHistory]);

  const handleUnaryOp = useCallback(
    (op: UnaryOp) => {
      const result = applyUnaryOp(state, op, angleMode);
      setState(result.state);
      if (result.entry) {
        appendHistory(result.entry);
      }
    },
    [state, angleMode, appendHistory]
  );

  const handleConstant = useCallback((name: 'pi' | 'e') => {
    setState((prev) => insertConstant(prev, name));
  }, []);

  const handleRecall = useCallback((entry: HistoryEntry) => {
    setState((prev) => ({
      ...prev,
      currentInput: numberToRawString(entry.rawResult),
      waitingForNextOperand: false,
      error: null,
      expression: prev.operator ? prev.expression : '',
    }));
    setMobileHistoryOpen(false);
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleSelectMode = useCallback((nextMode: CalcMode) => {
    setMode(nextMode);
    setMenuOpen(false);
  }, []);

  // Flash key visual briefly when triggered via physical keyboard
  const flashKey = useCallback((key: string) => {
    setPressedKey(key);
    window.setTimeout(() => {
      setPressedKey((current) => (current === key ? null : current));
    }, 120);
  }, []);

  // Full physical keyboard support
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;

      if (key >= '0' && key <= '9') {
        e.preventDefault();
        handleDigit(key);
        flashKey(key);
        return;
      }

      if (key === '.' || key === ',') {
        e.preventDefault();
        handleDecimal();
        flashKey('.');
        return;
      }

      if (key === '+' || key === '-' || key === '*' || key === '/') {
        e.preventDefault();
        handleOperator(key);
        flashKey(key);
        return;
      }

      if (key === '^' && mode === 'scientific') {
        e.preventDefault();
        handleOperator('^');
        flashKey('^');
        return;
      }

      if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEquals();
        flashKey('Enter');
        return;
      }

      if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        flashKey('Backspace');
        return;
      }

      if (key === 'Escape') {
        e.preventDefault();
        if (menuOpen) {
          setMenuOpen(false);
          return;
        }
        if (mobileHistoryOpen) {
          setMobileHistoryOpen(false);
          return;
        }
        handleAllClear();
        flashKey('Escape');
        return;
      }

      if (key.toLowerCase() === 'c') {
        e.preventDefault();
        handleClear();
        flashKey('c');
        return;
      }

      if (key === '%') {
        e.preventDefault();
        handlePercent();
        flashKey('%');
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    flashKey,
    handleAllClear,
    handleBackspace,
    handleClear,
    handleDecimal,
    handleDigit,
    handleEquals,
    handleOperator,
    handlePercent,
    menuOpen,
    mobileHistoryOpen,
    mode,
  ]);

  const canClearEntry = !state.error && state.currentInput !== '0' && !state.waitingForNextOperand;
  const isScientific = mode === 'scientific';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact minimal header with mode menu icon */}
      <header
        className={`w-full mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-4 transition-[max-width] duration-200 ${
          isScientific ? 'max-w-5xl' : 'max-w-4xl'
        }`}
      >
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open calculator menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="min-w-[40px] min-h-[40px] -ml-2 inline-flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Calculator mode"
                className="absolute left-0 top-full mt-2 w-52 rounded-xl bg-white dark:bg-[#1E222A] border border-slate-200 dark:border-white/10 shadow-[0_10px_30px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-1.5 z-40"
              >
                <div className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Calculator mode
                </div>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={mode === 'standard'}
                  onClick={() => handleSelectMode('standard')}
                  className="w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Calculator className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    Standard
                  </span>
                  {mode === 'standard' && (
                    <Check className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={mode === 'scientific'}
                  onClick={() => handleSelectMode('scientific')}
                  className="w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <FlaskConical className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    Scientific
                  </span>
                  {mode === 'scientific' && (
                    <Check className="w-4 h-4 text-[#D95D39] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </div>

          <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            Calco
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            · {isScientific ? 'Scientific' : 'Standard'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            aria-label="Open calculation history"
            className="lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] whitespace-nowrap cursor-pointer"
          >
            <History className="w-4 h-4" aria-hidden="true" />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Main balanced workspace */}
      <main
        className={`flex-1 w-full mx-auto px-5 sm:px-8 py-6 sm:py-10 flex items-center justify-center ${
          isScientific ? 'max-w-5xl' : 'max-w-4xl'
        }`}
      >
        <div
          className={`w-full grid grid-cols-1 gap-8 lg:gap-10 items-stretch ${
            isScientific
              ? 'lg:grid-cols-[minmax(0,640px)_minmax(0,1fr)]'
              : 'lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]'
          }`}
        >
          {/* Calculator body */}
          <section
            aria-label={isScientific ? 'Scientific calculator' : 'Standard calculator'}
            className={`w-full mx-auto lg:mx-0 rounded-[24px] bg-[#F8F9FA] dark:bg-[#1B1E24] p-5 border border-slate-300/60 dark:border-white/[0.07] shadow-[0_12px_36px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] flex flex-col gap-4 sm:gap-5 ${
              isScientific ? 'max-w-[460px] lg:max-w-[640px]' : 'max-w-[380px]'
            }`}
          >
            <CalculatorDisplay
              currentInput={state.currentInput}
              expression={state.expression}
              error={state.error}
            />

            {isScientific ? (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,224px)_minmax(0,1fr)] gap-3 lg:gap-4">
                <ScientificKeypad
                  angleMode={angleMode}
                  secondMode={secondMode}
                  activeOperator={state.operator}
                  waitingForNextOperand={state.waitingForNextOperand}
                  pressedKey={pressedKey}
                  onToggleAngleMode={() => setAngleMode((prev) => (prev === 'deg' ? 'rad' : 'deg'))}
                  onToggleSecondMode={() => setSecondMode((prev) => !prev)}
                  onUnaryOp={handleUnaryOp}
                  onConstant={handleConstant}
                  onPowerOperator={() => handleOperator('^')}
                />
                <CalculatorKeypad
                  activeOperator={state.operator}
                  waitingForNextOperand={state.waitingForNextOperand}
                  canClearEntry={canClearEntry}
                  pressedKey={pressedKey}
                  onDigit={handleDigit}
                  onDecimal={handleDecimal}
                  onOperator={handleOperator}
                  onEquals={handleEquals}
                  onClear={handleClear}
                  onAllClear={handleAllClear}
                  onBackspace={handleBackspace}
                  onPercent={handlePercent}
                  onToggleSign={handleToggleSign}
                />
              </div>
            ) : (
              <CalculatorKeypad
                activeOperator={state.operator}
                waitingForNextOperand={state.waitingForNextOperand}
                canClearEntry={canClearEntry}
                pressedKey={pressedKey}
                onDigit={handleDigit}
                onDecimal={handleDecimal}
                onOperator={handleOperator}
                onEquals={handleEquals}
                onClear={handleClear}
                onAllClear={handleAllClear}
                onBackspace={handleBackspace}
                onPercent={handlePercent}
                onToggleSign={handleToggleSign}
              />
            )}
          </section>

          {/* Desktop calculation tape */}
          <aside
            aria-label="Calculation history"
            className="hidden lg:flex flex-col py-2 max-h-[540px]"
          >
            <HistoryTape
              entries={history}
              onRecall={handleRecall}
              onClear={handleClearHistory}
            />

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
              <span>Keys: 0–9</span>
              <span aria-hidden="true">·</span>
              <span>{isScientific ? '+ − × ÷ ^' : '+ − × ÷'}</span>
              <span aria-hidden="true">·</span>
              <span>Enter for =</span>
              <span aria-hidden="true">·</span>
              <span>Esc to clear</span>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile slide-up history sheet */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Calculation history"
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <div className="relative bg-[#F8F9FA] dark:bg-[#1B1E24] rounded-t-3xl border-t border-slate-200 dark:border-white/10 px-5 pt-3 pb-8 max-h-[72vh] flex flex-col shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-4 shrink-0" />
            <div className="flex-1 overflow-hidden flex flex-col min-h-[220px]">
              <HistoryTape
                entries={history}
                onRecall={handleRecall}
                onClear={handleClearHistory}
                onCloseMobile={() => setMobileHistoryOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
