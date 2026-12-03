import { describe, expect, it } from 'vitest';
import { demoSession as demo, HERO_INTERVENTION_ID } from '@/data/demo';
import { completeIntervention, createSession } from '@/lib/session';
import { analyze, attribution, descendantIds, directionChanges, normalizedEntropy, participation } from '.';

const recovered = completeIntervention(demo, HERO_INTERVENTION_ID);
const counts = (s: ReturnType<typeof analyze>) => s.clusterDistribution.map((c) => c.count);
const value = (s: ReturnType<typeof analyze>) => (s.evenness.kind === 'value' ? s.evenness.value : NaN);

describe('demo numbers', () => {
  it.each([
    ['baseline', [3, 2, 2, 1], 0.953, 4, 3 / 8, 8, 2 / 8],
    ['explored', [2, 2, 2, 1], 0.975, 4, 2 / 7, 8, 1 / 7],
    ['refined', [4, 1, 2, 0], 0.870, 3, 4 / 7, 8, 4 / 7],
    ['final', [4, 0, 1, 0], 0.722, 2, 4 / 5, 6, 4 / 5],
    ['post_intervention', [4, 1, 1, 0], 0.790, 3, 4 / 6, 7, 4 / 6],
  ] as const)('%s', (stage, expected, evenness, directions, top, retained, overlap) => {
    const s = analyze(recovered, stage);
    expect(counts(s)).toEqual(expected);
    expect(value(s)).toBeCloseTo(evenness, 3);
    expect(s.directions).toEqual({ represented: directions, total: 4 });
    expect(s.topClusterShare).toBeCloseTo(top, 5);
    expect(s.retention).toMatchObject({ retained, total: 8 });
    expect(s.aiOverlap).toBeCloseTo(overlap, 5);
  });

  it('separates lost ideas from absorbed ones', () => {
    const final = analyze(demo, 'final');
    expect(final.gapIdeaIds).toEqual(['i-shadowing', 'i-datasets']);
    expect(final.absorbedIdeaIds).toEqual(['i-mentoring', 'i-officehours']);
    expect(analyze(recovered, 'post_intervention').gapIdeaIds).toEqual(['i-datasets']);
  });

  it('attributes cluster moves to AI rewrites and drops to discussion', () => {
    const rows = attribution(demo, 'final');
    expect(rows.find((r) => r.source === 'ai_rewrite')).toMatchObject({ moved: 2, dropped: 0 });
    expect(rows.find((r) => r.source === 'discussion')).toMatchObject({ moved: 0, dropped: 2 });
    expect(rows.filter((r) => r.source !== 'ai_rewrite').every((r) => r.moved === 0)).toBe(true);
  });

  it('lists each move and drop that the attribution counts', () => {
    expect(directionChanges(demo, 'final').map((c) => [c.kind, c.ideaId, c.fromClusterId, c.toIdeaId, c.toClusterId, c.source])).toEqual([
      ['moved', 'i-mentoring', 'c-peer', 'i-mentormatch', 'c-discovery', 'ai_rewrite'],
      ['moved', 'i-officehours', 'c-faculty', 'i-booking', 'c-discovery', 'ai_rewrite'],
      ['dropped', 'i-shadowing', 'c-peer', null, undefined, 'discussion'],
      ['dropped', 'i-datasets', 'c-formats', null, undefined, 'discussion'],
    ]);
    expect(directionChanges(demo, 'explored')).toEqual([]);
    expect(attribution(demo, 'explored')).toEqual([{ source: 'merge', moved: 0, dropped: 0, revived: 0 }]);
  });

  it('counts an idea the intervention brought back', () => {
    const rows = attribution(recovered, 'post_intervention');
    expect(rows.find((r) => r.source === 'intervention')).toEqual({ source: 'intervention', moved: 0, dropped: 0, revived: 1 });
    expect(directionChanges(recovered, 'post_intervention').at(-1)).toMatchObject({
      kind: 'revived', ideaId: 'i-shadowing', toIdeaId: 'i-shadowweeks', toClusterId: 'c-peer', source: 'intervention',
    });
    expect(attribution(recovered, 'final').every((r) => r.revived === 0)).toBe(true);
  });

  it('follows lineage over more than one step', () => {
    expect(descendantIds(demo, 'i-portal')).toEqual(['i-platform', 'i-collab-platform']);
  });

  it('counts original ideas per participant', () => {
    expect(participation(demo).reduce((sum, p) => sum + p.count, 0)).toBe(8);
  });
});

describe('edge cases', () => {
  it('never divides by log(1)', () => {
    expect(normalizedEntropy([])).toEqual({ kind: 'none' });
    expect(normalizedEntropy([0, 0])).toEqual({ kind: 'none' });
    expect(normalizedEntropy([5, 0])).toEqual({ kind: 'single' });
  });

  it('returns nulls, not NaN, for an empty session', () => {
    const empty = createSession({
      id: 's', createdAt: '2026-01-01T00:00:00Z', title: 't', problemStatement: 'p', objective: 'o',
      duration: '1h', constraints: [], teamSize: 3,
    });
    expect(analyze(empty, 'baseline')).toEqual({
      stage: 'baseline', activeCount: 0, clusterDistribution: [], evenness: { kind: 'none' }, directions: null,
      topClusterShare: null, retention: null, gapIdeaIds: [], absorbedIdeaIds: [], aiOverlap: null, illustrativeSpread: null,
    });
    expect(attribution(empty, 'final')).toEqual([]);
  });
});
