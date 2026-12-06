import { describe, expect, it } from 'vitest';
import { nightDeposit as C } from '../src/cases/handmade/case-000-night-deposit';
import { evaluateLink, nextLead } from '../src/engine/deduction';
import { goalStates, openLocations } from '../src/engine/progress';
import { parseRedacted } from '../src/engine/redaction';
import { gradeResolution } from '../src/engine/resolution';
import { solve, validateCase } from '../src/engine/validate';

const none = new Set<string>();

describe('evaluateLink', () => {
  it('confirms an exact rule and produces its deduction', () => {
    const out = evaluateLink(C, ['E_ROSTER', 'E_SAFELOG'], none);
    expect(out.kind).toBe('confirmed');
    if (out.kind === 'confirmed') expect(out.deduction.id).toBe('D_CODE');
  });

  it('reports contradictions as their own outcome', () => {
    const out = evaluateLink(C, ['E_DANA_STMT', 'D_CAR'], new Set(['D_CAR']));
    expect(out.kind).toBe('contradiction');
  });

  it('chains deductions into a master clue', () => {
    const out = evaluateLink(C, ['D_CODE', 'C_ALIBI'], new Set(['D_CODE', 'C_ALIBI']));
    expect(out.kind).toBe('confirmed');
    if (out.kind === 'confirmed') expect(out.deduction.tier).toBe('master');
  });

  it('accepts an alternative path to the same conclusion', () => {
    const out = evaluateLink(C, ['D_CODE', 'D_CAR', 'E_DANA_STMT'], new Set(['D_CODE', 'D_CAR']));
    expect(out.kind).toBe('confirmed');
    if (out.kind === 'confirmed') expect(out.deduction.id).toBe('M_RETURN');
  });

  it('says "known" when the conclusion is already established', () => {
    expect(evaluateLink(C, ['E_SAFELOG', 'E_ROSTER'], new Set(['D_CODE'])).kind).toBe('known');
  });

  it('gives a hint for an explicit near-miss', () => {
    const out = evaluateLink(C, ['E_SAFELOG', 'E_DANA_STMT'], none);
    expect(out.kind).toBe('partial');
    if (out.kind === 'partial') expect(out.text).toMatch(/slot 02/);
  });

  it('gives a partial hint for part of a larger rule', () => {
    const out = evaluateLink(C, ['D_CAR', 'D_CODE'], none);
    expect(out.kind).toBe('partial');
  });

  it('asks to narrow down when a rule is buried in noise', () => {
    const out = evaluateLink(C, ['E_SAFELOG', 'E_ROSTER', 'E_TAB'], none);
    expect(out.kind).toBe('partial');
  });

  it('marks unrelated links unsupported', () => {
    expect(evaluateLink(C, ['E_TAB', 'E_DEBT'], none).kind).toBe('unsupported');
  });

  it('rejects single-item links', () => {
    expect(evaluateLink(C, ['E_TAB', 'E_TAB'], none).kind).toBe('invalid');
  });

  it('is order-independent and deterministic', () => {
    const a = evaluateLink(C, ['E_CCTV', 'E_PERMITS'], none);
    const b = evaluateLink(C, ['E_PERMITS', 'E_CCTV'], none);
    expect(a).toEqual(b);
  });
});

describe('places', () => {
  const ids = (k: string[]) => openLocations(C, new Set(k)).map((l) => l.id);
  it('starts with three open places', () => {
    expect(ids([])).toEqual(['L_OFFICE', 'L_LOT', 'L_INTERVIEW']);
  });
  it("opens the bar after Leon's story and the desk after the code deduction", () => {
    expect(ids(['E_LEON_STMT'])).toContain('L_BAR');
    expect(ids(['E_LEON_STMT'])).not.toContain('L_DESK');
    expect(ids(['D_CODE'])).toContain('L_DESK');
  });
});

describe('hints and goals', () => {
  it('points at the first pair the player can already connect', () => {
    const lead = nextLead(C, new Set(['E_SAFELOG', 'E_ROSTER', 'E_TAB']), new Set());
    expect(lead?.id).toBe('R_CODE');
  });
  it('has no lead when nothing in hand connects', () => {
    expect(nextLead(C, new Set(['E_TAB', 'E_DEBT']), new Set())).toBeNull();
  });
  it('marks a goal ready once a full proof set is in hand', () => {
    expect(goalStates(C, new Set()).Q_WHO).toBe('open');
    expect(goalStates(C, new Set(['D_CODE', 'C_ALIBI'])).Q_WHO).toBe('ready');
  });
});

describe('redaction', () => {
  it('reveals only established spans', () => {
    const segs = parseRedacted('A {{X|secret}} B {{Y|other}}', new Set(['X']));
    expect(segs).toEqual([
      { kind: 'text', text: 'A ' },
      { kind: 'redacted', key: 'X', text: 'secret', revealed: true },
      { kind: 'text', text: ' B ' },
      { kind: 'redacted', key: 'Y', text: 'other', revealed: false },
    ]);
  });
});

describe('resolution', () => {
  const all = solve(C).established;
  const perfect = {
    Q_WHO: { choice: ['P_DANA'], proof: ['M_RETURN'] },
    Q_HOW: { choice: ['SLOT02'], proof: ['D_CODE'] },
    Q_WHEN: { choice: ['T2340'], proof: ['D_CAR'] },
    Q_WHY: { choice: ['RENT'], proof: ['D_MOTIVE'] },
    Q_CLEARED: { choice: ['P_MARTIN', 'P_LEON'], proof: ['D_LEON', 'D_MARTIN'] },
  };

  it('grades a fully proven answer as correct, 100', () => {
    const r = gradeResolution(C, perfect, all);
    expect(r.result).toBe('correct');
    expect(r.score).toBe(100);
  });

  it('is incorrect when the culprit is wrong', () => {
    const r = gradeResolution(C, { ...perfect, Q_WHO: { choice: ['P_MARTIN'], proof: ['D_MARTIN_DEBT'] } }, all);
    expect(r.result).toBe('incorrect');
  });

  it('is incomplete when the culprit is right but unproven', () => {
    const r = gradeResolution(C, { ...perfect, Q_WHO: { choice: ['P_DANA'], proof: [] } }, all);
    expect(r.result).toBe('incomplete');
  });

  it('takes 5 points per hint', () => {
    expect(gradeResolution(C, perfect, all, 2).score).toBe(90);
  });

  it('is partial when a secondary answer is missing', () => {
    const { Q_WHY: _skip, ...rest } = perfect;
    void _skip;
    const r = gradeResolution(C, rest, all);
    expect(r.result).toBe('partial');
    expect(r.perQuestion.Q_WHY).toBe('blank');
  });
});

describe('case integrity', () => {
  it('case-000 passes validation and is fully solvable', () => {
    expect(validateCase(C)).toEqual([]);
  });
});
