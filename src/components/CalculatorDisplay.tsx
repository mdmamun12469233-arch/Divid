import { AlertCircle, Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDisplayValue } from '../utils/arithmetic';

interface CalculatorDisplayProps {
  currentInput: string;
  expression: string;
  error: string | null;
}

export function CalculatorDisplay({ currentInput, expression, error }: CalculatorDisplayProps) {
  const [copied, setCopied] = useState(false);

  const formattedValue = error ? error : formatDisplayValue(currentInput);

  // Scale font size down cleanly so long numbers never clip or overflow
  const length = formattedValue.length;
  let sizeClass = 'text-5xl sm:text-[52px]';
  if (error) {
    sizeClass = 'text-2xl sm:text-[26px]';
  } else if (length > 14) {
    sizeClass = 'text-2xl sm:text-[28px]';
  } else if (length > 11) {
    sizeClass = 'text-3xl sm:text-[34px]';
  } else if (length > 8) {
    sizeClass = 'text-4xl sm:text-[42px]';
  }

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    if (error) return;
    try {
      await navigator.clipboard.writeText(currentInput);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <div
      className="relative flex flex-col justify-between min-h-[136px] rounded-[14px] bg-[#16191E] dark:bg-[#0C0E12] px-5 pt-4 pb-5 text-right select-text border border-black/10 dark:border-white/5"
      role="region"
      aria-label="Calculator display"
    >
      <div className="flex items-center justify-between gap-3 min-h-[24px]">
        <button
          type="button"
          onClick={handleCopy}
          disabled={Boolean(error)}
          aria-label={copied ? 'Result copied' : 'Copy result'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] rounded px-1.5 py-0.5 -ml-1.5 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>

        <div
          className="font-mono tabular-nums text-sm text-slate-400 truncate max-w-[75%]"
          aria-live="off"
        >
          {expression || '\u00A0'}
        </div>
      </div>

      <div
        className={`flex items-center justify-end gap-2 mt-3 font-mono tabular-nums font-medium tracking-tight leading-none whitespace-nowrap overflow-hidden ${sizeClass} ${
          error ? 'text-amber-300' : 'text-[#F5F7F9]'
        }`}
        aria-live="polite"
        aria-atomic="true"
      >
        {error && <AlertCircle className="w-5 h-5 shrink-0 text-amber-300" aria-hidden="true" />}
        <span className="truncate">{formattedValue}</span>
      </div>
    </div>
  );
}
