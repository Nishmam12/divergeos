import { describe, expect, it } from 'vitest';
import { HERO_INTERVENTION_ID, demoSession } from '@/data/demo';
import { completeIntervention, parkDirection } from '@/lib/session';
import { informedConvergence, originCounts, preservedOriginals, reportStages, timeline } from './model';

describe('report model', () => {
  const after = completeIntervention(demoSession, HERO_INTERVENTION_ID);

  it('compares start and final, and adds the post-intervention column only once one ran', () => {
    expect(reportStages(demoSession)).toEqual(['baseline', 'final']);
    expect(reportStages(after)).toEqual(['baseline', 'final', 'post_intervention']);
  });

  it('keeps 6 of 8 originals at final, 7 after the hero intervention', () => {
    expect(preservedOriginals(demoSession, 'final')).toHaveLength(6);
    expect(preservedOriginals(after, 'post_intervention')).toHaveLength(7);
  });

  it('orders the timeline by stage, then time', () => {
    const ids = timeline(after).map((e) => e.id);
    expect(ids[0]).toBe('e-merge');
    expect(ids.at(-1)).toBe('e-revive-shadowing');
  });

  it('counts origins over the active set', () => {
    const c = originCounts(demoSession, 'final');
    expect(c.human + c.ai_assisted + c.ai_generated).toBe(5);
  });

  it('shows a parked direction only while it is empty', () => {
    const parked = parkDirection(demoSession, 'c-peer', 'Out of scope this term', '2026-01-12T11:35:00Z');
    expect(informedConvergence(parked, 'final').map((p) => p.clusterId)).toEqual(['c-peer']);
    const revived = completeIntervention(parked, HERO_INTERVENTION_ID);
    expect(informedConvergence(revived, 'post_intervention')).toEqual([]);
  });
});
