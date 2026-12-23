import { AngleMode, Operator, UnaryOp } from '../utils/arithmetic';

interface ScientificKeypadProps {
  angleMode: AngleMode;
  secondMode: boolean;
  activeOperator: Operator | null;
  waitingForNextOperand: boolean;
  pressedKey: string | null;
  onToggleAngleMode: () => void;
  onToggleSecondMode: () => void;
  onUnaryOp: (op: UnaryOp) => void;
  onConstant: (name: 'pi' | 'e') => void;
  onPowerOperator: () => void;
}

export function ScientificKeypad({
  angleMode,
  secondMode,
  activeOperator,
  waitingForNextOperand,
  pressedKey,
  onToggleAngleMode,
  onToggleSecondMode,
  onUnaryOp,
  onConstant,
  onPowerOperator,
}: ScientificKeypadProps) {
  const sciKeyClass =
    'calc-key h-[46px] sm:h-[52px] lg:h-[62px] rounded-xl bg-[#E8ECF0] dark:bg-[#16191F] text-slate-800 dark:text-slate-200 text-sm font-medium border border-slate-200/70 dark:border-white/[0.05] hover:bg-[#DDE2E8] dark:hover:bg-[#1E222A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';

  const toggleActiveClass =
    'calc-key h-[46px] sm:h-[52px] lg:h-[62px] rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold border border-slate-900 dark:border-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] dark:focus-visible:ring-offset-[#1B1E24] flex items-center justify-center cursor-pointer select-none whitespace-nowrap';

  const isPowerActive = activeOperator === '^' && waitingForNextOperand;

  return (
    <div
      className="grid grid-cols-5 lg:grid-cols-3 gap-2 sm:gap-2.5 lg:gap-3"
      role="group"
      aria-label="Scientific functions"
    >
      {/* Controls */}
      <button
        type="button"
        onClick={onToggleSecondMode}
        aria-pressed={secondMode}
        aria-label="Toggle inverse and alternate functions"
        className={secondMode ? toggleActiveClass : sciKeyClass}
      >
        2nd
      </button>

      <button
        type="button"
        onClick={onToggleAngleMode}
        aria-label={`Switch angle unit (currently ${angleMode === 'deg' ? 'degrees' : 'radians'})`}
        className={`${sciKeyClass} font-mono text-xs tracking-wide font-semibold text-[#B84323] dark:text-[#F08463]`}
      >
        {angleMode === 'deg' ? 'DEG' : 'RAD'}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp('abs')}
        aria-label="Absolute value"
        className={`${sciKeyClass} font-mono`}
      >
        |x|
      </button>

      {/* Trig row */}
      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'asin' : 'sin')}
        aria-label={secondMode ? 'Inverse sine' : 'Sine'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            sin<sup className="text-[10px]">−1</sup>
          </span>
        ) : (
          'sin'
        )}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'acos' : 'cos')}
        aria-label={secondMode ? 'Inverse cosine' : 'Cosine'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            cos<sup className="text-[10px]">−1</sup>
          </span>
        ) : (
          'cos'
        )}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'atan' : 'tan')}
        aria-label={secondMode ? 'Inverse tangent' : 'Tangent'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            tan<sup className="text-[10px]">−1</sup>
          </span>
        ) : (
          'tan'
        )}
      </button>

      {/* Logs & Power */}
      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'exp' : 'ln')}
        aria-label={secondMode ? 'e to the power of x' : 'Natural logarithm'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            e<sup className="text-[10px]">x</sup>
          </span>
        ) : (
          'ln'
        )}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'pow10' : 'log')}
        aria-label={secondMode ? '10 to the power of x' : 'Base-10 logarithm'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            10<sup className="text-[10px]">x</sup>
          </span>
        ) : (
          'log'
        )}
      </button>

      <button
        type="button"
        onClick={onPowerOperator}
        data-pressed={pressedKey === '^'}
        aria-pressed={isPowerActive}
        aria-label="Exponent (x to the power of y)"
        className={isPowerActive ? toggleActiveClass : sciKeyClass}
      >
        <span>
          x<sup className="text-[10px]">y</sup>
        </span>
      </button>

      {/* Powers, roots, reciprocal */}
      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'cube' : 'sq')}
        aria-label={secondMode ? 'Cube' : 'Square'}
        className={sciKeyClass}
      >
        {secondMode ? (
          <span>
            x<sup className="text-[10px]">3</sup>
          </span>
        ) : (
          <span>
            x<sup className="text-[10px]">2</sup>
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp(secondMode ? 'cbrt' : 'sqrt')}
        aria-label={secondMode ? 'Cube root' : 'Square root'}
        className={sciKeyClass}
      >
        {secondMode ? '∛x' : '√x'}
      </button>

      <button
        type="button"
        onClick={() => onUnaryOp('inv')}
        aria-label="Reciprocal (1 divided by x)"
        className={`${sciKeyClass} font-mono`}
      >
        1/x
      </button>

      {/* Constants & factorial */}
      <button
        type="button"
        onClick={() => onUnaryOp('fact')}
        aria-label="Factorial"
        className={`${sciKeyClass} font-mono`}
      >
        n!
      </button>

      <button
        type="button"
        onClick={() => onConstant('pi')}
        aria-label="Pi constant"
        className={`${sciKeyClass} font-serif text-base`}
      >
        π
      </button>

      <button
        type="button"
        onClick={() => onConstant('e')}
        aria-label="Euler's number"
        className={`${sciKeyClass} italic text-base`}
      >
        e
      </button>
    </div>
  );
}
