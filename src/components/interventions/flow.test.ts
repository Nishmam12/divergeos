// The DV-07 self-check: completing the hero intervention brings the lost direction back.
import { describe, expect, it } from 'vitest';
import { HERO_INTERVENTION_ID, demoSession } from '@/data/demo';
import { attribution, directionCoverage, isActive } from '@/lib/metrics';
import { completeIntervention, setInterventionStatus } from '@/lib/session';

describe('hero intervention', () => {
  const accepted = setInterventionStatus(demoSession, HERO_INTERVENTION_ID, 'accepted');
  const done = completeIntervention(accepted, HERO_INTERVENTION_ID);

  it('starts at 2 of 4 directions', () => {
    expect(directionCoverage(demoSession, 'final')).toEqual({ represented: 2, total: 4 });
  });

  it('brings back shadowing: 3 of 4 directions, one revival', () => {
    expect(directionCoverage(done, 'post_intervention')).toEqual({ represented: 3, total: 4 });
    expect(attribution(done, 'post_intervention').find((r) => r.source === 'intervention')?.revived).toBe(1);
    const added = done.ideas.find((i) => i.id === 'i-shadowweeks');
    expect(added && isActive(added, 'post_intervention')).toBe(true);
    expect(done.interventions.find((i) => i.id === HERO_INTERVENTION_ID)?.status).toBe('completed');
  });

  it('does not add the result twice', () => {
    expect(completeIntervention(done, HERO_INTERVENTION_ID).evolutions.length).toBe(done.evolutions.length);
  });
});
