import { describe, expect, it } from 'vitest';
import { demoSession as demo, GUARD_PREVIEW_ID, HERO_INTERVENTION_ID } from '@/data/demo';
import { analyze, availableStages, isActive } from '@/lib/metrics';
import {
  addIdea, applyEvolution, applyGuardChoice, completeIntervention, parkDirection, previewGuardChoice,
  setInterventionStatus,
} from '.';

describe('interventions', () => {
  it('adds the shadowing idea once and opens the post-intervention stage', () => {
    const once = completeIntervention(demo, HERO_INTERVENTION_ID);
    const twice = completeIntervention(once, HERO_INTERVENTION_ID);
    expect(once.snapshotStage).toBe('post_intervention');
    expect(availableStages(once)).toContain('post_intervention');
    expect(twice.ideas).toHaveLength(demo.ideas.length + 1);
    expect(twice.interventions.find((i) => i.id === HERO_INTERVENTION_ID)?.status).toBe('completed');
  });

  it('does not change the original session', () => {
    completeIntervention(demo, HERO_INTERVENTION_ID);
    setInterventionStatus(demo, HERO_INTERVENTION_ID, 'dismissed');
    expect(demo.snapshotStage).toBe('final');
    expect(demo.interventions.every((i) => i.status === 'suggested')).toBe(true);
  });
});

describe('Diversity Guard', () => {
  it('shows that the rewrite would lose a direction and the alternative would not', () => {
    const rewrite = previewGuardChoice(demo, GUARD_PREVIEW_ID, 'rewrite')!;
    const divergent = previewGuardChoice(demo, GUARD_PREVIEW_ID, 'divergent')!;
    expect(rewrite.before.directions?.represented).toBe(2);
    expect(rewrite.after.directions?.represented).toBe(1);
    expect(rewrite.after.evenness).toEqual({ kind: 'single' });
    expect(divergent.after.directions?.represented).toBe(2);
  });

  it('cannot be applied twice', () => {
    const applied = applyGuardChoice(demo, GUARD_PREVIEW_ID, 'rewrite');
    expect(previewGuardChoice(applied, GUARD_PREVIEW_ID, 'divergent')).toBeNull();
    expect(applyGuardChoice(applied, GUARD_PREVIEW_ID, 'divergent')).toBe(applied);
  });
});

describe('editing', () => {
  it('ignores a duplicate idea id', () => {
    expect(addIdea(demo, demo.ideas[0])).toBe(demo);
  });

  it('retires the sources of a merge at that stage', () => {
    const merged = applyEvolution(
      demo,
      {
        id: 'e-test', sourceIdeaIds: ['i-booking', 'i-mentormatch'], resultingIdeaId: 'i-test', changeType: 'merge',
        source: 'merge', stage: 'final', timestamp: '2026-01-12T12:00:00Z', description: 'test',
      },
      { ...demo.ideas[0], id: 'i-test', introducedAt: 'final', retiredAt: undefined },
    );
    const booking = merged.ideas.find((i) => i.id === 'i-booking')!;
    expect(isActive(booking, 'refined')).toBe(true);
    expect(isActive(booking, 'final')).toBe(false);
    expect(analyze(merged, 'final').activeCount).toBe(4);
  });

  it('keeps one parked reason per direction', () => {
    const parked = parkDirection(parkDirection(demo, 'c-faculty', 'a', 't'), 'c-faculty', 'b', 't');
    expect(parked.parkedDirections).toEqual([{ clusterId: 'c-faculty', reason: 'b', timestamp: 't' }]);
  });
});
