import type { ProceduralUasaQuestion } from '../data/uasaGenerator';

export function normalizeAnswerInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/−|–/g, '-')
    .replace(/^rm\s*/i, '')
    .replace(/\brm\s*(?=\d)/gi, '')
    .replace(/,/g, '')
    .replace(/\s*(cm²|cm³|m²|m³|cm2|cm3|m2|m3|cm|km|kg|mℓ|ml|ℓ|l|g|m|minit|mins|min|jam|hrs|hr|sen|%)\s*$/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/(\d)\s+(?=\d{3}\b)/g, '$1')
    .trim();
}

export function parseNumericOrFraction(raw: string): number | null {
  const preClean = raw.trim().toLowerCase().replace(/−|–/g, '-');
  if (!preClean) return null;

  // Handle mixed(w,n,d) before comma stripping
  const mixedToken = preClean.match(/^mixed\(\s*(-?\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
  if (mixedToken) {
    const w = Number(mixedToken[1]);
    const n = Number(mixedToken[2]);
    const d = Number(mixedToken[3]);
    if (d === 0) return null;
    const sign = w < 0 ? -1 : 1;
    return sign * (Math.abs(w) + n / d);
  }

  // Handle frac(n,d) before comma stripping
  const fracToken = preClean.match(/^frac\(\s*(-?\d+)\s*,\s*(\d+)\s*\)$/);
  if (fracToken) {
    const n = Number(fracToken[1]);
    const d = Number(fracToken[2]);
    if (d === 0) return null;
    return n / d;
  }

  const cleaned = normalizeAnswerInput(raw);
  if (!cleaned) return null;

  // Handle mixed number "2 1/4"
  const mixedPlain = cleaned.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedPlain) {
    const w = Number(mixedPlain[1]);
    const n = Number(mixedPlain[2]);
    const d = Number(mixedPlain[3]);
    if (d === 0) return null;
    const sign = w < 0 ? -1 : 1;
    return sign * (Math.abs(w) + n / d);
  }

  // Handle plain fraction "3/4"
  const fracPlain = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (fracPlain) {
    const n = Number(fracPlain[1]);
    const d = Number(fracPlain[2]);
    if (d === 0) return null;
    return n / d;
  }

  // Handle plain integer/decimal (remove spaces between digits like "1 250")
  const compact = cleaned.replace(/\s+/g, '');
  if (/^-?\d+(?:\.\d+)?$/.test(compact)) {
    const num = Number(compact);
    return Number.isFinite(num) ? num : null;
  }

  return null;
}

export function doesAnswerMatch(
  input: string,
  accepted: string[],
  numericTarget?: number,
  tolerance = 1e-4
): boolean {
  const normInput = normalizeAnswerInput(input);
  if (!normInput) return false;
  const compactInput = normInput.replace(/\s+/g, '');

  for (const ans of accepted) {
    const normAns = normalizeAnswerInput(ans);
    if (!normAns) continue;
    if (normInput === normAns || compactInput === normAns.replace(/\s+/g, '')) {
      return true;
    }
  }

  const parsedInput = parseNumericOrFraction(input);
  if (parsedInput !== null) {
    if (typeof numericTarget === 'number' && Number.isFinite(numericTarget)) {
      if (Math.abs(parsedInput - numericTarget) <= tolerance) {
        return true;
      }
    }
    for (const ans of accepted) {
      const parsedAns = parseNumericOrFraction(ans);
      if (parsedAns !== null && Math.abs(parsedInput - parsedAns) <= tolerance) {
        return true;
      }
    }
  }

  return false;
}

export interface StructuredGradeResult {
  earned: number;
  methodMarks: number;
  answerMarks: number;
  stepResults: Record<string, boolean>;
  finalCorrect: boolean;
  awardedMethodOnly: boolean;
}

export function gradeStructuredQuestion(
  question: ProceduralUasaQuestion,
  stepValues: Record<string, string>
): StructuredGradeResult {
  const stepResults: Record<string, boolean> = {};
  const steps = question.steps;
  const lastStep = steps[steps.length - 1];

  for (const st of steps) {
    const val = stepValues[st.id] ?? '';
    stepResults[st.id] = doesAnswerMatch(val, st.accepted, st.numericTarget);
  }

  const finalCorrect = lastStep ? Boolean(stepResults[lastStep.id]) : false;
  if (finalCorrect) {
    return {
      earned: question.marks,
      methodMarks: Math.max(0, question.marks - 1),
      answerMarks: 1,
      stepResults,
      finalCorrect: true,
      awardedMethodOnly: false,
    };
  }

  const maxMethod = Math.max(0, question.marks - 1);
  let earnedMethod = 0;
  for (const st of steps.slice(0, -1)) {
    if (stepResults[st.id]) {
      earnedMethod += st.marks;
    }
  }
  const methodMarks = Math.min(maxMethod, earnedMethod);
  return {
    earned: methodMarks,
    methodMarks,
    answerMarks: 0,
    stepResults,
    finalCorrect: false,
    awardedMethodOnly: methodMarks > 0,
  };
}
