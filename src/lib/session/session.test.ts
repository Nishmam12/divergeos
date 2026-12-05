import { describe, expect, it } from 'vitest';
import { demoSession as demo, GUARD_PREVIEW_ID, HERO_INTERVENTION_ID } from '@/data/demo';
import { analyze, availableStages, isActive, originalIdeas } from '@/lib/metrics';
import {
  addCluster, addIdea, applyEvolution, applyGuardChoice, assignCluster, completeIntervention, createSession, dropIdea,
  mergeIdeas, parkDirection, previewGuardChoice, unparkDirection, refineIdea, setInterventionStatus, setParticipationStatus, setSessionStage,
  setIdeaStatus, setPreserved, snapshotForStage, updateIdea, bringBack, setAsideIdeas,
} from '.';

const change = (n: string) => ({ evolutionId: `e-${n}`, timestamp: '2026-01-12T12:00:00Z', note: n });
const derived = (n: string) => ({ ...change(n), id: `i-${n}`, fields: { title: n, description: n } });

/** A new session holding two original ideas in two clusters. */
const fresh = () => {
  let s = createSession({
    id: 's', createdAt: '2026-01-01T00:00:00Z', title: 't', problemStatement: 'p', objective: 'o', duration: '1h',
    constraints: [], teamSize: 2,
    participants: [{ id: 'p', name: 'P', avatar: 'P', role: 'r', participationStatus: 'drafting' }],
  });
  s = addCluster(addCluster(s, { id: 'c1', name: 'One', description: '' }), { id: 'c2', name: 'Two', description: '' });
  for (const n of ['a', 'b']) {
    s = addIdea(s, { ...demo.ideas[0], id: n, retiredAt: undefined, clusterId: undefined, position: undefined });
  }
  return assignCluster(assignCluster(s, 'a', 'c1'), 'b', 'c2');
};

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

describe('changes made in the app', () => {
  it('keeps cluster-based claims true after a merge', () => {
    const merged = mergeIdeas(demo, ['i-collab-platform', 'i-booking'], derived('both'));
    const idea = merged.ideas.find((i) => i.id === 'i-both')!;
    expect(idea.clusterId).toBe('c-discovery');
    expect(idea.position).toEqual({ x: 27.5, y: 42 });
    expect(analyze(merged, 'final').absorbedIdeaIds).toEqual(['i-mentoring', 'i-officehours']);
    expect(analyze(merged, 'final').directions).toEqual({ represented: 2, total: 4 });
  });

  it('does not call an ungrouped survivor another direction', () => {
    const refined = refineIdea(demo, 'i-collab-platform', {
      ...derived('loose'), source: 'human_edit', fields: { title: 't', description: 'd', clusterId: undefined },
    });
    expect(analyze(refined, 'final').absorbedIdeaIds).toEqual(['i-mentoring', 'i-officehours']);
  });

  it('never rewrites the baseline', () => {
    const start = fresh();
    for (const next of [mergeIdeas(start, ['a', 'b'], derived('m')), dropIdea(start, 'a', change('d'))]) {
      expect(analyze(next, 'baseline').activeCount).toBe(2);
      expect(next.snapshotStage).toBe('explored');
    }
  });

  it('refuses to change an idea that is no longer active', () => {
    expect(refineIdea(demo, 'i-portal', { ...derived('x'), source: 'ai_rewrite' })).toBe(demo);
    expect(mergeIdeas(demo, ['i-booking', 'i-booking'], derived('x'))).toBe(demo);
    expect(dropIdea(demo, 'i-datasets', change('x'))).toBe(demo);
  });

  it('maps workflow steps to the timeline and only moves it forward', () => {
    expect(snapshotForStage('intervention')).toBe('final');
    const explored = setSessionStage(fresh(), 'exploration');
    expect(explored.snapshotStage).toBe('explored');
    expect(setSessionStage(demo, 'exploration').snapshotStage).toBe('final');
    // The portal is retired in the demo; a copy added now must still be active.
    const added = addIdea(explored, { ...demo.ideas[0], id: 'late' }).ideas.at(-1)!;
    expect(added.introducedAt).toBe('explored');
    expect(isActive(added, 'explored')).toBe(true);
  });

  it('keeps the final record when an intervention has no prepared result', () => {
    const done = completeIntervention(demo, 'int-no-platform');
    const added = addIdea(done, { ...demo.ideas[0], id: 'offline', retiredAt: undefined });
    expect(analyze(added, 'final').activeCount).toBe(5);
    expect(analyze(added, 'post_intervention').activeCount).toBe(6);
  });

  it('keeps AI involvement visible through refines and merges', () => {
    const originOf = (s: typeof demo, id: string) => s.ideas.find((i) => i.id === id)?.originType;
    const ai = refineIdea(demo, 'i-microprojects', { ...derived('ai'), source: 'ai_rewrite' });
    const human = refineIdea(demo, 'i-microprojects', { ...derived('hand'), source: 'human_edit' });
    const merged = mergeIdeas(demo, ['i-collab-platform', 'i-booking'], derived('both'));
    expect(originOf(ai, 'i-ai')).toBe('ai_assisted');
    expect(originOf(merged, 'i-both')).toBe('ai_assisted');
    expect(originOf(human, 'i-hand')).toBe('human');
  });

  it('does not let an edit move an idea on the timeline', () => {
    // Type-level guard: typecheck fails if the patch type is loosened.
    // @ts-expect-error retiredAt is not editable
    updateIdea(demo, 'i-booking', { retiredAt: 'baseline' });
  });

  it('records who has submitted', () => {
    expect(setParticipationStatus(fresh(), 'p', 'submitted').participants[0].participationStatus).toBe('submitted');
  });
});

describe('informed convergence', () => {
  it('can take back a set-aside direction without touching the others', () => {
    const parked = parkDirection(parkDirection(demo, 'c-peer', 'a', 't'), 'c-faculty', 'b', 't');
    expect(unparkDirection(parked, 'c-peer').parkedDirections.map((p) => p.clusterId)).toEqual(['c-faculty']);
    expect(unparkDirection(demo, 'c-peer').parkedDirections).toEqual([]);
  });

  it('forgets the reason once the direction holds a current idea again', () => {
    const parked = parkDirection(demo, 'c-peer', 'old reason', 't');
    const revived = completeIntervention(parked, HERO_INTERVENTION_ID);
    expect(revived.ideas.some((i) => i.clusterId === 'c-peer' && i.retiredAt === undefined)).toBe(true);
    expect(revived.parkedDirections).toEqual([]);
    // Losing the direction again starts with no reason attached.
    const revivedId = revived.ideas.find((i) => i.clusterId === 'c-peer' && i.retiredAt === undefined)!.id;
    expect(dropIdea(revived, revivedId, change('x')).parkedDirections).toEqual([]);
  });

  it('forgets the reason when an idea is moved into the direction', () => {
    let s = setSessionStage(fresh(), 'exploration');
    s = dropIdea(s, 'b', change('drop'));
    s = parkDirection(s, 'c2', 'why', 't');
    expect(assignCluster(s, 'a', 'c2').parkedDirections).toEqual([]);
    expect(assignCluster(s, 'a', 'c1').parkedDirections).toHaveLength(1);
  });
});

describe('marks the team set by hand', () => {
  const ideaOf = (s: ReturnType<typeof fresh>, id: string) => s.ideas.find((i) => i.id === id)!;

  it.each(['human_edit', 'ai_rewrite'] as const)('keeps a kept idea kept through a %s', (source) => {
    const next = refineIdea(setPreserved(fresh(), 'a', true), 'a', { ...derived('v2'), source });
    expect(ideaOf(next, 'i-v2').preserved).toBe(true);
  });

  it('keeps a merged idea when one of its sources was kept, and not otherwise', () => {
    const kept = mergeIdeas(setPreserved(fresh(), 'b', true), ['a', 'b'], derived('m'));
    expect(ideaOf(kept, 'i-m').preserved).toBe(true);
    expect(ideaOf(mergeIdeas(fresh(), ['a', 'b'], derived('m')), 'i-m').preserved).toBe(false);
  });

  it.each(['rewrite', 'divergent'] as const)('keeps a kept idea kept when the %s is accepted', (choice) => {
    const kept = setPreserved(demo, 'i-microprojects', true);
    expect(previewGuardChoice(kept, GUARD_PREVIEW_ID, choice)).not.toBeNull();
    const next = applyGuardChoice(kept, GUARD_PREVIEW_ID, choice);
    const added = next.ideas.find((i) => i.id === demo.guardPreviews[0][choice].idea.id)!;
    expect(added.preserved).toBe(true);
    expect(isActive(added, next.snapshotStage)).toBe(true);
  });

  it.each(['parked', 'underexplored'] as const)('keeps the %s mark on a new version', (mark) => {
    const marked = setIdeaStatus(fresh(), 'a', mark);
    const next = refineIdea(marked, 'a', { ...derived('v2'), source: 'human_edit' });
    expect(ideaOf(next, 'i-v2').status).toBe(mark);
  });

  it.each(['parked', 'underexplored'] as const)('keeps the %s mark when an AI rewrite is accepted', (mark) => {
    const next = applyGuardChoice(setIdeaStatus(demo, 'i-microprojects', mark), GUARD_PREVIEW_ID, 'rewrite');
    expect(next.ideas.find((i) => i.id === 'i-microlistings')!.status).toBe(mark);
  });

  it('still takes the status from the lineage when nothing was marked', () => {
    const refined = refineIdea(fresh(), 'a', { ...derived('v2'), source: 'human_edit' });
    expect(ideaOf(refined, 'i-v2')).toMatchObject({ status: 'modified', preserved: false });
    const merged = mergeIdeas(setIdeaStatus(fresh(), 'a', 'parked'), ['a', 'b'], derived('m'));
    expect(ideaOf(merged, 'i-m').status).toBe('merged');
  });
});

describe('bring back', () => {
  const ids = { id: 'i-back', evolutionId: 'e-back', timestamp: '2026-01-12T12:00:00Z' };

  it('lists the demo ideas that were set aside', () => {
    expect(setAsideIdeas(demo).map((i) => i.id)).toEqual(['i-shadowing', 'i-datasets']);
  });

  it('closes the gap and raises retention through lineage', () => {
    const after = analyze(bringBack(demo, 'i-shadowing', ids), 'final');
    expect(after.gapIdeaIds).toEqual(['i-datasets']);
    expect(after.retention?.retained).toBe(7);
    expect(after.directions?.represented).toBe(3);
  });

  it('adds a new copy and keeps the history', () => {
    const next = bringBack(demo, 'i-shadowing', ids);
    const old = demo.ideas.find((i) => i.id === 'i-shadowing')!;
    const copy = next.ideas.find((i) => i.id === 'i-back')!;
    expect(copy).toMatchObject({
      title: old.title, description: old.description, clusterId: 'c-peer', position: old.position,
      originType: old.originType, originParticipantId: old.originParticipantId,
      status: 'new', preserved: false, introducedAt: 'final',
    });
    expect(copy.retiredAt).toBeUndefined();
    expect(next.evolutions.at(-1)).toMatchObject({
      changeType: 'revive', source: 'discussion', sourceIdeaIds: ['i-shadowing'], resultingIdeaId: 'i-back', stage: 'final',
    });
    expect(next.evolutions.filter((e) => e.changeType === 'drop')).toHaveLength(2);
  });

  it('refuses a second time, a merged idea, an active idea, an unknown id and a taken id', () => {
    const once = bringBack(demo, 'i-shadowing', ids);
    expect(bringBack(once, 'i-shadowing', { ...ids, id: 'i-two', evolutionId: 'e-two' })).toBe(once);
    for (const id of ['i-portal', 'i-collab-platform', 'nope']) expect(bringBack(demo, id, ids)).toBe(demo);
    expect(bringBack(demo, 'i-datasets', { ...ids, id: 'i-portal' })).toBe(demo);
  });

  it('can be set aside again, and then the copy is the one offered', () => {
    const again = dropIdea(bringBack(demo, 'i-shadowing', ids), 'i-back', change('again'));
    expect(setAsideIdeas(again).map((i) => i.id)).toEqual(['i-datasets', 'i-back']);
  });

  it('works either side of the intervention', () => {
    const after = completeIntervention(demo, HERO_INTERVENTION_ID);
    expect(setAsideIdeas(after).map((i) => i.id)).toEqual(['i-datasets']);
    const both = completeIntervention(bringBack(demo, 'i-shadowing', ids), HERO_INTERVENTION_ID);
    expect(both.ideas.map((i) => i.id)).toEqual(expect.arrayContaining(['i-back', 'i-shadowweeks']));
  });
});

describe('authorship and themes across versions', () => {
  it('a hand edit keeps its author; a merge or AI rewrite has none', () => {
    let s = setSessionStage(fresh(), 'exploration');
    s = refineIdea(s, 'a', { ...derived('hand'), source: 'human_edit' });
    expect(s.ideas.find((i) => i.id === 'i-hand')!.originParticipantId).toBe(demo.ideas[0].originParticipantId);
    s = refineIdea(s, 'b', { ...derived('ai'), source: 'ai_rewrite' });
    expect(s.ideas.find((i) => i.id === 'i-ai')!.originParticipantId).toBeNull();
    s = mergeIdeas(s, ['i-hand', 'i-ai'], derived('m'));
    expect(s.ideas.find((i) => i.id === 'i-m')!.originParticipantId).toBeNull();
  });

  it('a discussion refine keeps its author too', () => {
    const s = refineIdea(setSessionStage(fresh(), 'exploration'), 'a', { ...derived('d'), source: 'discussion' });
    expect(s.ideas.find((i) => i.id === 'i-d')!.originParticipantId).toBe(demo.ideas[0].originParticipantId);
  });

  it('an original edited before grouping takes its direction from its versions, and follows a regroup', () => {
    let s = createSession({
      id: 's', createdAt: 't', title: 't', problemStatement: 'p', objective: '', duration: '', constraints: [], teamSize: 1,
    });
    for (const n of ['a', 'b']) s = addIdea(s, { ...demo.ideas[0], id: n, clusterId: undefined });
    s = setSessionStage(s, 'exploration');
    s = refineIdea(s, 'a', { ...derived('a2'), source: 'human_edit' });
    s = refineIdea(s, 'b', { ...derived('b2'), source: 'human_edit' });
    s = addCluster(addCluster(s, { id: 'c1', name: 'One', description: '' }), { id: 'c2', name: 'Two', description: '' });
    s = assignCluster(assignCluster(s, 'i-a2', 'c1'), 'i-b2', 'c2');
    expect(analyze(s, s.snapshotStage).directions).toEqual({ represented: 2, total: 2 });
    // Moving the version is a regroup, not a loss.
    s = assignCluster(s, 'i-a2', 'c2');
    expect(analyze(s, s.snapshotStage).directions).toEqual({ represented: 1, total: 1 });
    expect(s.ideas.find((i) => i.id === 'a')!.clusterId).toBeUndefined();
  });

  it('a version grouped two edits later gives the original its direction at every stage', () => {
    let s = createSession({
      id: 's', createdAt: 't', title: 't', problemStatement: 'p', objective: '', duration: '', constraints: [], teamSize: 1,
    });
    s = addIdea(s, { ...demo.ideas[0], id: 'a', clusterId: undefined });
    s = setSessionStage(s, 'exploration');
    s = refineIdea(s, 'a', { ...derived('a2'), source: 'human_edit' });
    s = setSessionStage(s, 'refinement');
    s = refineIdea(s, 'i-a2', { ...derived('a3'), source: 'human_edit' });
    s = assignCluster(addCluster(s, { id: 'c1', name: 'One', description: '' }), 'i-a3', 'c1');
    for (const stage of ['baseline', 'explored', 'refined'] as const) {
      expect(analyze(s, stage).directions).toEqual({ represented: 1, total: 1 });
    }
    expect(analyze(s, 'baseline').clusterDistribution).toEqual([{ clusterId: 'c1', count: 1, share: 1 }]);
  });

  it('an ungrouped idea merged into a grouped one counts in that direction', () => {
    let s = setSessionStage(assignCluster(fresh(), 'a', undefined), 'exploration');
    s = mergeIdeas(s, ['a', 'b'], derived('m'));
    expect(originalIdeas(s).find((i) => i.id === 'a')!.clusterId).toBe('c2');
    expect(analyze(s, s.snapshotStage).directions).toEqual({ represented: 1, total: 1 });
  });

  it('an old saved park on a live direction does not survive its next loss', () => {
    let s = setSessionStage(fresh(), 'exploration');
    s = { ...s, parkedDirections: [{ clusterId: 'c2', reason: 'stale', timestamp: 't' }] };
    expect(dropIdea(s, 'b', change('x')).parkedDirections).toEqual([]);
  });
});
