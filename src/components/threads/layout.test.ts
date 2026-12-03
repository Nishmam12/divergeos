import { describe, expect, it } from 'vitest';
import { HERO_INTERVENTION_ID, demoSession as demo } from '@/data/demo';
import { addIdea, bringBack, completeIntervention, createSession, dropIdea, mergeIdeas, setSessionStage } from '@/lib/session';
import type { ThinkingSession } from '@/types';
import { rowOrder, threadsModel } from './layout';

const at = '2026-01-12T12:00:00Z';
const ids = { id: 'i-back', evolutionId: 'e-back', timestamp: at };
const thread = (session: ThinkingSession, rootId: string) => threadsModel(session).threads.find((t) => t.rootId === rootId)!;

/** A session made in the browser: no themes, no map positions. */
const own = (...titles: string[]) => {
  let s = createSession({
    id: 's', createdAt: at, title: 't', problemStatement: 'p', objective: 'o', duration: '1h', constraints: [], teamSize: 1,
  });
  s = setSessionStage(s, 'exploration');
  for (const title of titles) {
    s = addIdea(s, { ...demo.ideas[0], id: title, title, retiredAt: undefined, clusterId: undefined, position: undefined });
  }
  return s;
};

describe('threads in the demo', () => {
  const model = threadsModel(demo);

  it('has a column per stage reached, a band per theme and a line per starting idea', () => {
    expect(model.stages).toEqual(['baseline', 'explored', 'refined', 'final']);
    expect(model.bands.map((b) => b.name)).toEqual(['Discovery and matching', 'Peer pathways', 'New project formats', 'Faculty access']);
    expect(model.threads).toHaveLength(8);
  });

  it('ends a line that nothing descends from, without calling it rejected', () => {
    const t = thread(demo, 'i-shadowing');
    expect(t.points[3]).toBeNull();
    expect(t.stoppedAt).toBe('final');
    expect(t.sentence).toContain('not the same as rejected');
  });

  it('runs merged lines together', () => {
    expect(thread(demo, 'i-portal').points[3]?.ideaId).toBe('i-collab-platform');
    expect(thread(demo, 'i-matching').points[3]?.ideaId).toBe('i-collab-platform');
    expect(thread(demo, 'i-portal').sentence).toContain('was merged into');
  });

  it('moves a line to the band of what the idea became, and marks AI involvement', () => {
    const t = thread(demo, 'i-mentoring');
    expect(t.points[0]).toMatchObject({ band: 1, ai: false });
    expect(t.points[2]).toMatchObject({ band: 0, ai: true });
    expect(t.sentence).toContain('became "Mentor-matching module"');
  });
});

describe('threads when ideas return', () => {
  it('continues the line after the intervention', () => {
    const after = completeIntervention(demo, HERO_INTERVENTION_ID);
    const t = thread(after, 'i-shadowing');
    expect(threadsModel(after).stages).toHaveLength(5);
    expect(t.returnedAt).toBe('post_intervention');
    expect(t.points[4]).toMatchObject({ ideaId: 'i-shadowweeks', band: 1 });
    expect(t.sentence).toContain('was brought back as "Cross-department shadowing weeks"');
  });

  it('shows a set-aside and return at the same stage, not an unbroken line', () => {
    const t = thread(bringBack(demo, 'i-shadowing', ids), 'i-shadowing');
    expect(t.returnedAt).toBe('final');
    expect(t.stoppedAt).toBeUndefined();
    expect(t.points[3]?.ideaId).toBe('i-back');
    expect(t.sentence).toContain('brought back');
  });

  it('says when it was set aside again', () => {
    const again = dropIdea(bringBack(demo, 'i-shadowing', ids), 'i-back', { evolutionId: 'e-again', timestamp: at, note: 'x' });
    const t = thread(again, 'i-shadowing');
    expect(t.returnedAt).toBe('final');
    expect(t.stoppedAt).toBe('final');
    expect(t.sentence).toContain('set aside again');
  });

  it('gives a second descendant its own line with its own label', () => {
    const both = completeIntervention(bringBack(demo, 'i-shadowing', ids), HERO_INTERVENTION_ID);
    const model = threadsModel(both);
    expect(model.threads).toHaveLength(9);
    expect(new Set(model.threads.map((t) => t.key)).size).toBe(9);
    expect(new Set(model.threads.map((t) => t.label)).size).toBe(9);
    const second = model.threads.filter((t) => t.rootId === 'i-shadowing')[1];
    expect(second.points.slice(0, 4)).toEqual([null, null, null, null]);
    expect(second.stoppedAt).toBeUndefined();
  });
});

describe('threads in a browser-made session', () => {
  it('has one "Not grouped" band and a line for a later idea', () => {
    const model = threadsModel(own('a'));
    expect(model.bands.map((b) => b.name)).toEqual(['Not grouped']);
    expect(model.threads).toHaveLength(1);
    expect(model.threads[0].points.map((p) => p?.ideaId ?? null)).toEqual([null, 'a']);
    expect(model.threads[0].stoppedAt).toBeUndefined();
    expect(model.threads[0].sentence).toContain('still as it was written');
  });

  it('has no lines without ideas', () => {
    expect(threadsModel(own()).threads).toEqual([]);
  });

  it('handles an idea added and set aside at the same stage', () => {
    const dropped = dropIdea(own('a'), 'a', { evolutionId: 'e-d', timestamp: at, note: 'x' });
    const [t] = threadsModel(dropped).threads;
    expect(t.points).toEqual([null, null]);
    expect(t.stoppedAt).toBe('explored');
    expect(t.sentence).toContain('added and set aside');
  });

  it('runs three merged ideas together', () => {
    const merged = mergeIdeas(own('a', 'b', 'c'), ['a', 'b', 'c'], {
      id: 'm', evolutionId: 'e-m', timestamp: at, note: 'x', fields: { title: 'm', description: 'm' },
    });
    expect(threadsModel(merged).threads.map((t) => t.points.at(-1)?.ideaId)).toEqual(['m', 'm', 'm']);
  });
});

describe('row order', () => {
  it('puts lines that merge next to each other, so no other line sits between them', () => {
    const order = rowOrder(threadsModel(demo)).map((t) => t.rootId);
    expect(order.slice(0, 3)).toEqual(['i-portal', 'i-matching', 'i-labmap']);
    expect(order).toHaveLength(8);
  });
});

describe('a later version that was set aside and brought back', () => {
  const returned = (sourceId: string) =>
    bringBack(dropIdea(demo, sourceId, { evolutionId: 'e-drop', timestamp: at, note: 'x' }), sourceId, ids);

  it('still says the starting ideas were merged, not that they themselves came back', () => {
    const after = returned('i-collab-platform');
    for (const root of ['i-portal', 'i-matching']) {
      expect(thread(after, root).sentence).toContain(
        'was merged into "Interdisciplinary research collaboration platform", which was set aside and brought back at Final.',
      );
    }
  });

  it('says what a rewritten idea became before saying that version came back', () => {
    const sentence = thread(returned('i-labdirectory'), 'i-labmap').sentence;
    expect(sentence).toContain('became "Lab availability map inside the platform", which was set aside and brought back at Final.');
  });
});
