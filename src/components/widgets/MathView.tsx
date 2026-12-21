import React from 'react';

interface MathViewProps {
  expr?: string | null;
  className?: string;
  inline?: boolean;
}

/**
 * Finds the matching closing delimiter index given an opening index.
 */
function findMatchingDelimiter(str: string, openIdx: number, openChar: string, closeChar: string): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openChar) depth++;
    else if (str[i] === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Parses math expressions and LaTeX markup, rendering real mathematical typography:
 * - Radical with a continuous top vinculum (overbar) extending above EVERYTHING under the root,
 *   including nested expressions, fractions, powers, parentheses, and brackets.
 * - Vertical fractions with numerator, horizontal fraction bar, and denominator.
 * - Exponents with real superscripts (x², y³, etc.) and subscripts.
 * - Clean arithmetic and comparison symbols (×, ÷, ·, ±, ≤, ≥, ≠, ≈, π, °).
 */
export const MathView: React.FC<MathViewProps> = ({ expr, className = '', inline = true }) => {
  if (!expr) return null;

  return (
    <span
      className={`${
        inline ? 'inline-flex items-baseline flex-wrap' : 'flex items-center justify-center flex-wrap'
      } font-mono-math ${className}`}
    >
      {renderMathNodes(expr)}
    </span>
  );
};

/**
 * Recursively tokenizes and renders LaTeX/math expressions into React nodes
 * using balanced delimiter scanning so nested expressions always stay inside their root/fraction.
 */
export function renderMathNodes(rawText: string): React.ReactNode {
  if (!rawText) return null;

  const tokens: React.ReactNode[] = [];
  let cursor = 0;
  let keyIdx = 0;

  while (cursor < rawText.length) {
    const nextLatexSqrt = rawText.indexOf('\\sqrt', cursor);
    const nextLatexFrac = rawText.indexOf('\\frac', cursor);
    const nextPlainSqrt = rawText.indexOf('√', cursor);

    // Find earliest special token
    const candidates = [
      nextLatexSqrt !== -1 ? { type: 'latexSqrt' as const, idx: nextLatexSqrt } : null,
      nextLatexFrac !== -1 ? { type: 'latexFrac' as const, idx: nextLatexFrac } : null,
      nextPlainSqrt !== -1 ? { type: 'plainSqrt' as const, idx: nextPlainSqrt } : null,
    ].filter((c): c is NonNullable<typeof c> => c !== null);

    if (candidates.length === 0) {
      tokens.push(
        <React.Fragment key={`rem-${keyIdx++}`}>
          {renderSimpleMathText(rawText.slice(cursor))}
        </React.Fragment>
      );
      break;
    }

    candidates.sort((a, b) => a.idx - b.idx);
    const earliest = candidates[0];

    // Push plain text before earliest token
    if (earliest.idx > cursor) {
      tokens.push(
        <React.Fragment key={`pre-${keyIdx++}`}>
          {renderSimpleMathText(rawText.slice(cursor, earliest.idx))}
        </React.Fragment>
      );
    }

    if (earliest.type === 'latexSqrt') {
      let scan = earliest.idx + 5; // after '\sqrt'
      while (scan < rawText.length && rawText[scan] === ' ') scan++;

      let rootDegree: string | undefined;
      if (rawText[scan] === '[') {
        const closeBracket = findMatchingDelimiter(rawText, scan, '[', ']');
        if (closeBracket !== -1) {
          rootDegree = rawText.slice(scan + 1, closeBracket);
          scan = closeBracket + 1;
          while (scan < rawText.length && rawText[scan] === ' ') scan++;
        }
      }

      if (rawText[scan] === '{') {
        const closeBrace = findMatchingDelimiter(rawText, scan, '{', '}');
        if (closeBrace !== -1) {
          const radicand = rawText.slice(scan + 1, closeBrace);
          tokens.push(renderRadicalNode(radicand, keyIdx++, rootDegree));
          cursor = closeBrace + 1;
          continue;
        }
      }

      // Fallback single alphanumeric token after \sqrt
      const singleMatch = rawText.slice(scan).match(/^([0-9a-zA-Z]+)/);
      if (singleMatch) {
        tokens.push(renderRadicalNode(singleMatch[1], keyIdx++, rootDegree));
        cursor = scan + singleMatch[1].length;
        continue;
      }

      // Unmatched literal
      tokens.push(<React.Fragment key={`lit-${keyIdx++}`}>√</React.Fragment>);
      cursor = earliest.idx + 5;
    } else if (earliest.type === 'latexFrac') {
      let scan = earliest.idx + 5; // after '\frac'
      while (scan < rawText.length && rawText[scan] === ' ') scan++;

      if (rawText[scan] === '{') {
        const closeNum = findMatchingDelimiter(rawText, scan, '{', '}');
        if (closeNum !== -1) {
          let denStart = closeNum + 1;
          while (denStart < rawText.length && rawText[denStart] === ' ') denStart++;
          if (rawText[denStart] === '{') {
            const closeDen = findMatchingDelimiter(rawText, denStart, '{', '}');
            if (closeDen !== -1) {
              const num = rawText.slice(scan + 1, closeNum);
              const den = rawText.slice(denStart + 1, closeDen);
              tokens.push(
                <span
                  key={`frac-${keyIdx++}`}
                  className="inline-flex flex-col items-center align-middle mx-1 text-center font-mono-math"
                >
                  <span className="border-b-[1.5px] border-current px-1 text-[0.9em] leading-tight pb-0.5 w-full text-center">
                    {renderMathNodes(num)}
                  </span>
                  <span className="px-1 text-[0.9em] leading-tight pt-0.5 w-full text-center">
                    {renderMathNodes(den)}
                  </span>
                </span>
              );
              cursor = closeDen + 1;
              continue;
            }
          }
        }
      }

      tokens.push(<React.Fragment key={`litf-${keyIdx++}`}>\frac</React.Fragment>);
      cursor = earliest.idx + 5;
    } else {
      // Plain '√' symbol: support balanced √(...), √[...], or √number/symbol
      const scan = earliest.idx + 1;
      if (rawText[scan] === '(') {
        const closeParen = findMatchingDelimiter(rawText, scan, '(', ')');
        if (closeParen !== -1) {
          const radicand = rawText.slice(scan + 1, closeParen);
          tokens.push(renderRadicalNode(radicand, keyIdx++));
          cursor = closeParen + 1;
          continue;
        }
      } else if (rawText[scan] === '[') {
        const closeBracket = findMatchingDelimiter(rawText, scan, '[', ']');
        if (closeBracket !== -1) {
          const radicand = rawText.slice(scan + 1, closeBracket);
          tokens.push(renderRadicalNode(radicand, keyIdx++));
          cursor = closeBracket + 1;
          continue;
        }
      } else {
        const simpleMatch = rawText.slice(scan).match(/^([0-9a-zA-Z]+(?:[²³]|(?:\^[0-9]+))?)/);
        if (simpleMatch) {
          tokens.push(renderRadicalNode(simpleMatch[1], keyIdx++));
          cursor = scan + simpleMatch[1].length;
          continue;
        }
      }

      tokens.push(
        <span key={`litr-${keyIdx++}`} className="text-amber-400 font-sans">
          √
        </span>
      );
      cursor = earliest.idx + 1;
    }
  }

  return tokens.length === 1 ? tokens[0] : <>{tokens}</>;
}

/**
 * Renders a square/n-th root with a continuous vinculum bar directly above ALL of the radicand.
 */
function renderRadicalNode(radicand: string, keyNum: number, rootDegree?: string): React.ReactNode {
  return (
    <span
      key={`sqrt-${keyNum}`}
      className="inline-flex items-stretch mx-1 align-baseline font-serif"
      title={`Radice di ${radicand}`}
    >
      {rootDegree && (
        <sup className="text-[0.65em] -mr-1 font-bold text-amber-300 font-mono-math select-none self-start mt-0.5">
          {rootDegree}
        </sup>
      )}
      <span className="text-[1.22em] font-sans font-light leading-none select-none flex items-center text-amber-400">
        √
      </span>
      <span className="border-t-[2px] border-amber-400/95 pt-[2px] px-1.5 inline-flex items-baseline -ml-[2px] font-mono-math font-medium leading-tight">
        {renderMathNodes(radicand)}
      </span>
    </span>
  );
}

/**
 * Handles basic math text formatting: powers, exponents, LaTeX text commands, and math symbols.
 */
function renderSimpleMathText(text: string): React.ReactNode {
  const cleaned = text
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\textbf\{([^}]+)\}/g, '$1')
    .replace(/\\times/g, ' × ')
    .replace(/\\div/g, ' ÷ ')
    .replace(/\\cdot/g, ' · ')
    .replace(/\\pm/g, ' ± ')
    .replace(/\\le(q)?/g, ' ≤ ')
    .replace(/\\ge(q)?/g, ' ≥ ')
    .replace(/\\neq/g, ' ≠ ')
    .replace(/\\approx/g, ' ≈ ')
    .replace(/\\pi/g, 'π')
    .replace(/\^\\circ/g, '°')
    .replace(/\\circ/g, '°')
    .replace(/\\dots/g, '...')
    .replace(/\\ldots/g, '...')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\left\{/g, '{')
    .replace(/\\right\}/g, '}')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\quad/g, '   ')
    .replace(/\{,\}/g, ',')
    .replace(/\\([a-zA-Z]+)/g, '$1');

  return formatSuperscriptsAndSubscripts(cleaned);
}

/**
 * Transforms ^2, ^3, ^{n}, _1, _2 into superscripts and subscripts.
 */
function formatSuperscriptsAndSubscripts(str: string): React.ReactNode {
  const parts = str.split(/(\^\{[^}]+\}|\^[0-9a-zA-Z]+|_[0-9a-zA-Z]+)/g);
  if (parts.length === 1) {
    return str
      .replace(/\^2\b/g, '²')
      .replace(/\^3\b/g, '³')
      .replace(/\^4\b/g, '⁴')
      .replace(/\^0\b/g, '⁰')
      .replace(/\^1\b/g, '¹');
  }

  return parts.map((part, idx) => {
    if (part.startsWith('^{') && part.endsWith('}')) {
      const exp = part.slice(2, -1);
      return (
        <sup key={idx} className="text-[0.75em] -top-1 ml-0.5 font-bold font-mono-math">
          {exp}
        </sup>
      );
    }
    if (part.startsWith('^')) {
      const exp = part.slice(1);
      return (
        <sup key={idx} className="text-[0.75em] -top-1 ml-0.5 font-bold font-mono-math">
          {exp}
        </sup>
      );
    }
    if (part.startsWith('_')) {
      const sub = part.slice(1);
      return (
        <sub key={idx} className="text-[0.75em] bottom-0 ml-0.5 font-bold font-mono-math">
          {sub}
        </sub>
      );
    }
    return part;
  });
}
