import { Delete } from 'lucide-react';
import { Operator } from '../utils/arithmetic';

interface CalculatorKeypadProps {
  activeOperator: Operator | null;
  waitingForNextOperand: boolean;
  canClearEntry: boolean;
  pressedKey: string | null;
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onOperator: (op: Operator) => void;
  onEquals: () => void;
  onClear: () => void;
  onAllClear: () => void;
  onBackspace: () => void;
  onPercent: () => void;
  onToggleSign: () => void;
}

export function CalculatorKeypad({
  activeOperator,
  waitingForNextOperand,
  canClearEntry,
  pressedKey,
  onDigit,
  onDecimal,
  onOperator,
  onEquals,
  onClear,
  onAllClear,
  onBackspace,
  onPercent,
  onToggleSign,
}: CalculatorKeypadProps) {
  const numKeyClass =
    'calc-key h-[60px] sm:h-[62px] rounded-xl bg-white dark:bg-[#242830] text-slate-900 dark:text-slate-100 text-xl font-medium font-mono tabular-nums border border-slate-200/90 dark:border-white/[0.06] shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:bg-slate-50 dark:hover:bg-[#2C313B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';

  const utilKeyClass =
    'calc-key h-[60px] sm:h-[62px] rounded-xl bg-[#E8ECF0] dark:bg-[#16191F] text-slate-700 dark:text-slate-300 text-base font-medium border border-slate-200/70 dark:border-white/[0.05] hover:bg-[#DDE2E8] dark:hover:bg-[#1E222A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';

  function getOperatorClass(op: Operator) {
    const isActive = activeOperator === op && waitingForNextOperand;
    if (isActive) {
      return 'calc-key h-[60px] sm:h-[62px] rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-2xl font-medium border border-slate-900 dark:border-slate-100 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';
    }
    return 'calc-key h-[60px] sm:h-[62px] rounded-xl bg-[#E1E6EB] dark:bg-[#2E3440] text-slate-900 dark:text-slate-100 text-2xl font-medium border border-slate-300/60 dark:border-white/[0.07] hover:bg-[#D5DCE3] dark:hover:bg-[#38404E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label="Calculator keypad">
      {/* Row 1 */}
      <button
        type="button"
        onClick={canClearEntry ? onClear : onAllClear}
        data-pressed={pressedKey === 'Escape' || pressedKey === 'c'}
        aria-label={canClearEntry ? 'Clear current entry' : 'All clear'}
        className={`${utilKeyClass} text-[#B84323] dark:text-[#F08463] font-semibold`}
      >
        {canClearEntry ? 'C' : 'AC'}
      </button>

      <button
        type="button"
        onClick={onBackspace}
        data-pressed={pressedKey === 'Backspace'}
        aria-label="Delete last digit"
        className={utilKeyClass}
      >
        <Delete className="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onPercent}
        data-pressed={pressedKey === '%'}
        aria-label="Percent"
        className={`${utilKeyClass} font-mono`}
      >
        %
      </button>

      <button
        type="button"
        onClick={() => onOperator('/')}
        data-pressed={pressedKey === '/'}
        aria-label="Divide"
        aria-pressed={activeOperator === '/' && waitingForNextOperand}
        className={getOperatorClass('/')}
      >
        ÷
      </button>

      {/* Row 2 */}
      {['7', '8', '9'].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDigit(d)}
          data-pressed={pressedKey === d}
          className={numKeyClass}
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onOperator('*')}
        data-pressed={pressedKey === '*'}
        aria-label="Multiply"
        aria-pressed={activeOperator === '*' && waitingForNextOperand}
        className={getOperatorClass('*')}
      >
        ×
      </button>

      {/* Row 3 */}
      {['4', '5', '6'].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDigit(d)}
          data-pressed={pressedKey === d}
          className={numKeyClass}
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onOperator('-')}
        data-pressed={pressedKey === '-'}
        aria-label="Subtract"
        aria-pressed={activeOperator === '-' && waitingForNextOperand}
        className={getOperatorClass('-')}
      >
        −
      </button>

      {/* Row 4 */}
      {['1', '2', '3'].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDigit(d)}
          data-pressed={pressedKey === d}
          className={numKeyClass}
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onOperator('+')}
        data-pressed={pressedKey === '+'}
        aria-label="Add"
        aria-pressed={activeOperator === '+' && waitingForNextOperand}
        className={getOperatorClass('+')}
      >
        +
      </button>

      {/* Row 5 */}
      <button
        type="button"
        onClick={onToggleSign}
        aria-label="Toggle positive or negative sign"
        className={`${numKeyClass} text-lg text-slate-700 dark:text-slate-300`}
      >
        ±
      </button>

      <button
        type="button"
        onClick={() => onDigit('0')}
        data-pressed={pressedKey === '0'}
        className={numKeyClass}
      >
        0
      </button>

      <button
        type="button"
        onClick={onDecimal}
        data-pressed={pressedKey === '.'}
        aria-label="Decimal point"
        className={numKeyClass}
      >
        .
      </button>

      <button
        type="button"
        onClick={onEquals}
        data-pressed={pressedKey === 'Enter' || pressedKey === '='}
        aria-label="Equals"
        className="calc-key h-[60px] sm:h-[62px] rounded-xl bg-[#D95D39] hover:bg-[#C6512F] text-white text-2xl font-semibold shadow-[0_2px_6px_rgba(217,93,57,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap"
      >
        =
      </button>
    </div>
  );
}
