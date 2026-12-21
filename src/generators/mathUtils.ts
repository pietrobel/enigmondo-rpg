/**
 * Mathematical utilities for puzzle generation, LaTeX formatting, and plausible distractor creation.
 */

import { PRNG } from '../core/prng.ts';

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

export function lcm(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  if (a === 0 || b === 0) return 0;
  return (a * b) / gcd(a, b);
}

export function isPrime(n: number): boolean {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function primeFactors(n: number): number[] {
  const factors: number[] = [];
  let d = 2;
  n = Math.abs(Math.round(n));
  while (n >= 2) {
    if (n % d === 0) {
      factors.push(d);
      n /= d;
    } else {
      d++;
      if (d * d > n) {
        if (n > 1) factors.push(n);
        break;
      }
    }
  }
  return factors;
}

export function simplifyFraction(num: number, den: number): [number, number] {
  if (den === 0) throw new Error('Denominator cannot be 0');
  const divisor = gcd(num, den);
  let sNum = num / divisor;
  let sDen = den / divisor;
  if (sDen < 0) {
    sNum = -sNum;
    sDen = -sDen;
  }
  return [sNum, sDen];
}

export function formatFraction(num: number, den: number): string {
  const [sNum, sDen] = simplifyFraction(num, den);
  if (sDen === 1) return `${sNum}`;
  return `${sNum}/${sDen}`;
}

export function formatFractionLatex(num: number, den: number): string {
  const [sNum, sDen] = simplifyFraction(num, den);
  if (sDen === 1) return `${sNum}`;
  if (sNum < 0) {
    return `-\\frac{${Math.abs(sNum)}}{${sDen}}`;
  }
  return `\\frac{${sNumSync(sNum)}}{${sDen}}`;
}

function sNumSync(n: number): string {
  return `${n}`;
}

/**
 * Generates exactly 3 unique distractors for numeric answers that reflect real student mistakes:
 * - sign error (-x)
 * - off-by-one / off-by-two
 * - reversed operation
 * - typical arithmetic slip
 */
export function generateNumericDistractors(
  correct: number,
  arg2?: PRNG | number,
  arg3?: PRNG | number
): [string, string, string] {
  let prng: PRNG;
  let rangeOffset = 4;

  if (arg2 instanceof PRNG) {
    prng = arg2;
    if (typeof arg3 === 'number') rangeOffset = arg3;
  } else if (arg3 instanceof PRNG) {
    prng = arg3;
    if (typeof arg2 === 'number') rangeOffset = arg2;
  } else {
    prng = new PRNG(1337);
  }

  const set = new Set<number>();
  const correctVal = Math.round(correct);

  // Plausible misconception 1: sign flip (if non-zero)
  if (correctVal !== 0) {
    set.add(-correctVal);
  }

  // Plausible misconception 2: off by 1 or 2
  set.add(correctVal + 1);
  set.add(correctVal - 1);
  set.add(correctVal + 2);
  set.add(correctVal - 2);

  // Plausible misconception 3: multiplied / divided slip
  if (correctVal % 2 === 0 && correctVal / 2 !== correctVal) {
    set.add(correctVal / 2);
  }
  set.add(correctVal * 2);

  // Gather values strictly distinct from correctVal
  const candidates: number[] = [];
  for (const v of set) {
    if (v !== correctVal) {
      candidates.push(v);
    }
  }

  // If not enough, generate nearby random numbers
  let fallbackDelta = rangeOffset;
  while (candidates.length < 5) {
    const v1 = correctVal + fallbackDelta;
    const v2 = correctVal - fallbackDelta;
    if (v1 !== correctVal && !candidates.includes(v1)) candidates.push(v1);
    if (v2 !== correctVal && !candidates.includes(v2)) candidates.push(v2);
    fallbackDelta += 2;
  }

  const chosen = prng.sample(candidates, 3);
  return [String(chosen[0]), String(chosen[1]), String(chosen[2])];
}

/**
 * Generates exactly 3 unique distractors for fraction answers.
 */
export function generateFractionDistractors(num: number, den: number, prng: PRNG): [string, string, string] {
  const [sNum, sDen] = simplifyFraction(num, den);
  const correctStr = formatFraction(sNum, sDen);
  const candidates = new Set<string>();

  // Inverted reciprocal: den / num
  if (sNum !== 0 && sNum !== sDen) {
    candidates.add(formatFraction(sDen, sNum));
  }
  // Sign flip
  candidates.add(formatFraction(-sNum, sDen));
  // Numerator slip (+1, -1)
  candidates.add(formatFraction(sNum + 1, sDen));
  candidates.add(formatFraction(sNum - 1, sDen));
  // Denominator slip (+1, -1)
  if (sDen > 1) {
    candidates.add(formatFraction(sNum, sDen + 1));
    candidates.add(formatFraction(sNum, sDen - 1));
  }
  // Addition of terms (num + den)
  candidates.add(formatFraction(sNum + sDen, sDen));

  const list: string[] = [];
  for (const item of candidates) {
    if (item !== correctStr && item !== '0/0' && !item.includes('/0')) {
      list.push(item);
    }
  }

  let counter = 1;
  while (list.length < 3) {
    const fake = formatFraction(sNum + counter, sDen + counter);
    if (fake !== correctStr && !list.includes(fake)) {
      list.push(fake);
    }
    counter++;
  }

  const sample = prng.sample(list, 3);
  return [sample[0], sample[1], sample[2]];
}
