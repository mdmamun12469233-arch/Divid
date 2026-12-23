export type Operator = '+' | '-' | '*' | '/' | '^';
export type AngleMode = 'deg' | 'rad';
export type UnaryOp =
  | 'sin'
  | 'cos'
  | 'tan'
  | 'asin'
  | 'acos'
  | 'atan'
  | 'ln'
  | 'log'
  | 'exp'
  | 'pow10'
  | 'sqrt'
  | 'cbrt'
  | 'sq'
  | 'cube'
  | 'inv'
  | 'fact'
  | 'abs';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  rawResult: number;
  timestamp: number;
}

export interface CalcState {
  currentInput: string;
  previousValue: number | null;
  operator: Operator | null;
  waitingForNextOperand: boolean;
  lastOperator: Operator | null;
  lastOperand: number | null;
  expression: string;
  error: string | null;
}

export const INITIAL_CALC_STATE: CalcState = {
  currentInput: '0',
  previousValue: null,
  operator: null,
  waitingForNextOperand: false,
  lastOperator: null,
  lastOperand: null,
  expression: '',
  error: null,
};

const MAX_DIGITS = 12;

export function operatorSymbol(op: Operator): string {
  switch (op) {
    case '+':
      return '+';
    case '-':
      return '−';
    case '*':
      return '×';
    case '/':
      return '÷';
    case '^':
      return '^';
  }
}

/**
 * Performs basic arithmetic and guards against IEEE 754 drift (e.g. 0.1 + 0.2).
 */
export function compute(left: number, right: number, op: Operator): { value: number | null; error: string | null } {
  let raw: number;
  switch (op) {
    case '+':
      raw = left + right;
      break;
    case '-':
      raw = left - right;
      break;
    case '*':
      raw = left * right;
      break;
    case '/':
      if (right === 0) {
        return { value: null, error: 'Cannot divide by 0' };
      }
      raw = left / right;
      break;
    case '^':
      raw = Math.pow(left, right);
      break;
  }

  if (Number.isNaN(raw)) {
    return { value: null, error: 'Invalid input' };
  }

  if (!Number.isFinite(raw)) {
    return { value: null, error: 'Overflow' };
  }

  // Normalize floating-point noise like 0.30000000000000004
  const normalized = Number.parseFloat(raw.toPrecision(12));
  return { value: Object.is(normalized, -0) ? 0 : normalized, error: null };
}

/**
 * Converts a computed number into a compact plain string (or scientific notation for extremes).
 */
export function numberToRawString(num: number): string {
  if (Object.is(num, -0)) return '0';
  const abs = Math.abs(num);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const normalized = Number.parseFloat(num.toPrecision(12));
  return String(normalized);
}

/**
 * Formats a numeric string with thousands separators while preserving active decimal typing.
 */
export function formatDisplayValue(raw: string): string {
  if (!raw) return '0';
  if (raw.includes('e') || raw.includes('E')) {
    return raw;
  }

  const isNegative = raw.startsWith('-');
  const unsigned = isNegative ? raw.slice(1) : raw;
  const [integerPart, decimalPart] = unsigned.split('.');

  const formattedInt = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const prefix = isNegative ? '−' : '';

  if (decimalPart !== undefined) {
    return `${prefix}${formattedInt}.${decimalPart}`;
  }
  return `${prefix}${formattedInt}`;
}

export function formatHistoryNumber(num: number): string {
  return formatDisplayValue(numberToRawString(num));
}

export function countDigits(raw: string): number {
  return raw.replace(/[^0-9]/g, '').length;
}

export function inputDigit(state: CalcState, digit: string): CalcState {
  if (state.error) {
    return {
      ...INITIAL_CALC_STATE,
      currentInput: digit,
    };
  }

  if (state.waitingForNextOperand) {
    return {
      ...state,
      currentInput: digit,
      waitingForNextOperand: false,
      // Clear finished expression when starting a brand new number after '='
      expression: state.operator ? state.expression : '',
    };
  }

  if (state.currentInput === '0') {
    return {
      ...state,
      currentInput: digit,
    };
  }

  if (state.currentInput === '-0') {
    return {
      ...state,
      currentInput: `-${digit}`,
    };
  }

  if (countDigits(state.currentInput) >= MAX_DIGITS) {
    return state;
  }

  return {
    ...state,
    currentInput: state.currentInput + digit,
  };
}

export function inputDecimal(state: CalcState): CalcState {
  if (state.error) {
    return {
      ...INITIAL_CALC_STATE,
      currentInput: '0.',
    };
  }

  if (state.waitingForNextOperand) {
    return {
      ...state,
      currentInput: '0.',
      waitingForNextOperand: false,
      expression: state.operator ? state.expression : '',
    };
  }

  if (state.currentInput.includes('.')) {
    return state;
  }

  return {
    ...state,
    currentInput: `${state.currentInput}.`,
  };
}

export function backspace(state: CalcState): CalcState {
  if (state.error) {
    return INITIAL_CALC_STATE;
  }

  if (state.waitingForNextOperand) {
    return state;
  }

  if (state.currentInput.length <= 1 || (state.currentInput.length === 2 && state.currentInput.startsWith('-'))) {
    return {
      ...state,
      currentInput: '0',
    };
  }

  return {
    ...state,
    currentInput: state.currentInput.slice(0, -1),
  };
}

export function clearEntry(state: CalcState): CalcState {
  if (state.error || (state.currentInput === '0' && state.operator === null)) {
    return INITIAL_CALC_STATE;
  }

  return {
    ...state,
    currentInput: '0',
    waitingForNextOperand: false,
  };
}

export function clearAll(): CalcState {
  return INITIAL_CALC_STATE;
}

export function toggleSign(state: CalcState): CalcState {
  if (state.error) {
    return state;
  }

  if (state.currentInput === '0') {
    return state;
  }

  const next = state.currentInput.startsWith('-')
    ? state.currentInput.slice(1)
    : `-${state.currentInput}`;

  return {
    ...state,
    currentInput: next,
    waitingForNextOperand: false,
  };
}

export function applyPercent(state: CalcState): CalcState {
  if (state.error) {
    return state;
  }

  const current = Number.parseFloat(state.currentInput);
  if (Number.isNaN(current)) return state;

  let nextVal: number;
  if (state.previousValue !== null && (state.operator === '+' || state.operator === '-')) {
    nextVal = (state.previousValue * current) / 100;
  } else {
    nextVal = current / 100;
  }

  const normalized = Number.parseFloat(nextVal.toPrecision(12));
  return {
    ...state,
    currentInput: numberToRawString(normalized),
    waitingForNextOperand: false,
  };
}

export interface EvalOutput {
  state: CalcState;
  entry: HistoryEntry | null;
}

export function chooseOperator(state: CalcState, nextOp: Operator): EvalOutput {
  if (state.error) {
    return { state, entry: null };
  }

  const currentNum = Number.parseFloat(state.currentInput);

  // If user changes operator before entering the next operand
  if (state.operator && state.waitingForNextOperand) {
    return {
      state: {
        ...state,
        operator: nextOp,
        expression: `${formatHistoryNumber(state.previousValue ?? currentNum)} ${operatorSymbol(nextOp)}`,
      },
      entry: null,
    };
  }

  // Chain calculation when an operator is already pending
  if (state.previousValue !== null && state.operator !== null) {
    const { value, error } = compute(state.previousValue, currentNum, state.operator);
    if (error !== null || value === null) {
      return {
        state: {
          ...INITIAL_CALC_STATE,
          error: error ?? 'Error',
          expression: `${formatHistoryNumber(state.previousValue)} ${operatorSymbol(state.operator)} ${formatHistoryNumber(currentNum)}`,
        },
        entry: null,
      };
    }

    const resultStr = numberToRawString(value);
    const expr = `${formatHistoryNumber(state.previousValue)} ${operatorSymbol(state.operator)} ${formatHistoryNumber(currentNum)}`;

    return {
      state: {
        currentInput: resultStr,
        previousValue: value,
        operator: nextOp,
        waitingForNextOperand: true,
        lastOperator: state.operator,
        lastOperand: currentNum,
        expression: `${formatHistoryNumber(value)} ${operatorSymbol(nextOp)}`,
        error: null,
      },
      entry: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression: expr,
        result: formatDisplayValue(resultStr),
        rawResult: value,
        timestamp: Date.now(),
      },
    };
  }

  return {
    state: {
      ...state,
      previousValue: currentNum,
      operator: nextOp,
      waitingForNextOperand: true,
      expression: `${formatHistoryNumber(currentNum)} ${operatorSymbol(nextOp)}`,
    },
    entry: null,
  };
}

export function evaluate(state: CalcState): EvalOutput {
  if (state.error) {
    return { state, entry: null };
  }

  const currentNum = Number.parseFloat(state.currentInput);

  // Standard evaluation: previousValue <op> currentInput
  if (state.operator !== null && state.previousValue !== null) {
    const { value, error } = compute(state.previousValue, currentNum, state.operator);
    const expr = `${formatHistoryNumber(state.previousValue)} ${operatorSymbol(state.operator)} ${formatHistoryNumber(currentNum)}`;

    if (error !== null || value === null) {
      return {
        state: {
          ...INITIAL_CALC_STATE,
          error: error ?? 'Error',
          expression: expr,
        },
        entry: null,
      };
    }

    const resultStr = numberToRawString(value);
    return {
      state: {
        currentInput: resultStr,
        previousValue: null,
        operator: null,
        waitingForNextOperand: true,
        lastOperator: state.operator,
        lastOperand: currentNum,
        expression: `${expr} =`,
        error: null,
      },
      entry: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression: expr,
        result: formatDisplayValue(resultStr),
        rawResult: value,
        timestamp: Date.now(),
      },
    };
  }

  // Repeated '=' repeats the last operation on the current display value
  if (state.lastOperator !== null && state.lastOperand !== null) {
    const { value, error } = compute(currentNum, state.lastOperand, state.lastOperator);
    const expr = `${formatHistoryNumber(currentNum)} ${operatorSymbol(state.lastOperator)} ${formatHistoryNumber(state.lastOperand)}`;

    if (error !== null || value === null) {
      return {
        state: {
          ...INITIAL_CALC_STATE,
          error: error ?? 'Error',
          expression: expr,
        },
        entry: null,
      };
    }

    const resultStr = numberToRawString(value);
    return {
      state: {
        currentInput: resultStr,
        previousValue: null,
        operator: null,
        waitingForNextOperand: true,
        lastOperator: state.lastOperator,
        lastOperand: state.lastOperand,
        expression: `${expr} =`,
        error: null,
      },
      entry: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression: expr,
        result: formatDisplayValue(resultStr),
        rawResult: value,
        timestamp: Date.now(),
      },
    };
  }

  return { state, entry: null };
}

function factorial(n: number): { value: number | null; error: string | null } {
  if (n < 0 || !Number.isInteger(n)) {
    return { value: null, error: 'Invalid input' };
  }
  if (n > 170) {
    return { value: null, error: 'Overflow' };
  }
  let acc = 1;
  for (let i = 2; i <= n; i++) {
    acc *= i;
  }
  return { value: acc, error: null };
}

export function applyUnaryOp(state: CalcState, op: UnaryOp, angleMode: AngleMode): EvalOutput {
  if (state.error) {
    return { state, entry: null };
  }

  const x = Number.parseFloat(state.currentInput);
  if (Number.isNaN(x)) {
    return { state, entry: null };
  }

  const formattedX = formatHistoryNumber(x);
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const unitSuffix = angleMode === 'deg' ? '°' : '';

  let raw: number | null = null;
  let error: string | null = null;
  let expr = '';

  switch (op) {
    case 'sin':
      expr = `sin(${formattedX}${unitSuffix})`;
      raw = Math.sin(angleMode === 'deg' ? toRad(x) : x);
      break;
    case 'cos':
      expr = `cos(${formattedX}${unitSuffix})`;
      raw = Math.cos(angleMode === 'deg' ? toRad(x) : x);
      break;
    case 'tan': {
      expr = `tan(${formattedX}${unitSuffix})`;
      if (angleMode === 'deg') {
        const mod = ((x % 180) + 180) % 180;
        if (Math.abs(mod - 90) < 1e-10) {
          error = 'Invalid input';
          break;
        }
      }
      raw = Math.tan(angleMode === 'deg' ? toRad(x) : x);
      break;
    }
    case 'asin':
      expr = `sin⁻¹(${formattedX})`;
      if (x < -1 || x > 1) {
        error = 'Invalid input';
      } else {
        const res = Math.asin(x);
        raw = angleMode === 'deg' ? toDeg(res) : res;
      }
      break;
    case 'acos':
      expr = `cos⁻¹(${formattedX})`;
      if (x < -1 || x > 1) {
        error = 'Invalid input';
      } else {
        const res = Math.acos(x);
        raw = angleMode === 'deg' ? toDeg(res) : res;
      }
      break;
    case 'atan': {
      expr = `tan⁻¹(${formattedX})`;
      const res = Math.atan(x);
      raw = angleMode === 'deg' ? toDeg(res) : res;
      break;
    }
    case 'ln':
      expr = `ln(${formattedX})`;
      if (x <= 0) error = 'Invalid input';
      else raw = Math.log(x);
      break;
    case 'log':
      expr = `log(${formattedX})`;
      if (x <= 0) error = 'Invalid input';
      else raw = Math.log10(x);
      break;
    case 'exp':
      expr = `e^(${formattedX})`;
      raw = Math.exp(x);
      break;
    case 'pow10':
      expr = `10^(${formattedX})`;
      raw = Math.pow(10, x);
      break;
    case 'sqrt':
      expr = `√(${formattedX})`;
      if (x < 0) error = 'Invalid input';
      else raw = Math.sqrt(x);
      break;
    case 'cbrt':
      expr = `∛(${formattedX})`;
      raw = Math.cbrt(x);
      break;
    case 'sq':
      expr = `(${formattedX})²`;
      raw = x * x;
      break;
    case 'cube':
      expr = `(${formattedX})³`;
      raw = x * x * x;
      break;
    case 'inv':
      expr = `1/(${formattedX})`;
      if (x === 0) error = 'Cannot divide by 0';
      else raw = 1 / x;
      break;
    case 'fact': {
      expr = `${formattedX}!`;
      const factRes = factorial(x);
      raw = factRes.value;
      error = factRes.error;
      break;
    }
    case 'abs':
      expr = `|${formattedX}|`;
      raw = Math.abs(x);
      break;
  }

  if (error !== null || raw === null || Number.isNaN(raw)) {
    return {
      state: {
        ...INITIAL_CALC_STATE,
        error: error ?? 'Invalid input',
        expression: expr,
      },
      entry: null,
    };
  }

  if (!Number.isFinite(raw)) {
    return {
      state: {
        ...INITIAL_CALC_STATE,
        error: 'Overflow',
        expression: expr,
      },
      entry: null,
    };
  }

  // Clamp trig floating-point dust near zero (e.g. sin(180°) = 1.22e-16)
  const cleaned = Math.abs(raw) < 1e-12 ? 0 : Number.parseFloat(raw.toPrecision(12));
  const resultStr = numberToRawString(cleaned);

  return {
    state: {
      ...state,
      currentInput: resultStr,
      waitingForNextOperand: true,
      expression: state.operator ? state.expression : `${expr} =`,
      error: null,
    },
    entry: {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: expr,
      result: formatDisplayValue(resultStr),
      rawResult: cleaned,
      timestamp: Date.now(),
    },
  };
}

export function insertConstant(state: CalcState, name: 'pi' | 'e'): CalcState {
  const value = name === 'pi' ? Math.PI : Math.E;
  const raw = numberToRawString(value);

  if (state.error) {
    return {
      ...INITIAL_CALC_STATE,
      currentInput: raw,
      waitingForNextOperand: true,
    };
  }

  return {
    ...state,
    currentInput: raw,
    waitingForNextOperand: true,
    expression: state.operator ? state.expression : '',
  };
}

