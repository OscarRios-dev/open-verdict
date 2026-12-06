import type { CaseDefinition } from './types';

export interface PlayerAnswer {
  choice: string[];
  proof: string[];
}

export type QuestionGrade = 'proven' | 'unproven' | 'wrong' | 'blank';
export type CaseResult = 'correct' | 'partial' | 'incomplete' | 'incorrect';

export interface ResolutionReport {
  result: CaseResult;
  /** 0–100 */
  score: number;
  perQuestion: Record<string, QuestionGrade>;
  /** Share of the case's deductions the player established, 0–1. */
  insight: number;
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  return b.every((x) => s.has(x));
}

export function gradeResolution(
  def: CaseDefinition,
  answers: Record<string, PlayerAnswer>,
  established: ReadonlySet<string>,
  hintsUsed = 0,
): ResolutionReport {
  const perQuestion: Record<string, QuestionGrade> = {};
  let earned = 0;
  let total = 0;
  let criticalWrong = false;
  let criticalUnproven = false;

  for (const a of def.truth.answers) {
    total += a.weight;
    const given = answers[a.questionId];
    let grade: QuestionGrade;
    if (!given || given.choice.length === 0) grade = 'blank';
    else if (!sameSet(given.choice, a.correct)) grade = 'wrong';
    else {
      const proof = new Set(given.proof);
      grade = a.proofs.some((set) => set.every((id) => proof.has(id))) ? 'proven' : 'unproven';
    }
    perQuestion[a.questionId] = grade;
    if (grade === 'proven') earned += a.weight;
    else if (grade === 'unproven') earned += a.weight * 0.4;
    if (a.critical && (grade === 'wrong' || grade === 'blank')) criticalWrong = true;
    if (a.critical && grade === 'unproven') criticalUnproven = true;
  }

  const allIds = def.truth.deductions.map((d) => d.id);
  const insight = allIds.length ? allIds.filter((id) => established.has(id)).length / allIds.length : 1;
  // Each hint costs 5 points; hints never decide whether the case is solved.
  const score = Math.max(0, Math.round((earned / total) * 100) - hintsUsed * 5);
  const grades = Object.values(perQuestion);

  let result: CaseResult;
  if (criticalWrong) result = 'incorrect';
  else if (criticalUnproven) result = 'incomplete';
  else if (grades.every((g) => g === 'proven')) result = 'correct';
  else result = 'partial';

  return { result, score, perQuestion, insight };
}
