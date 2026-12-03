import { describe, expect, it } from 'vitest';
import type { Idea, Point } from '@/types';
import { activeIdeas, parentIds } from '@/lib/metrics';
import { demoSession as demo } from '.';

const prepared = [
  ...demo.interventions.flatMap((i) => (i.outcome ? [i.outcome] : [])),
  ...demo.guardPreviews.flatMap((p) => [p.rewrite, p.divergent]),
];
const allIdeas: Idea[] = [...demo.ideas, ...prepared.map((p) => p.idea)];
const allEvolutions = [...demo.evolutions, ...prepared.map((p) => p.evolution)];
const ids = new Set(allIdeas.map((i) => i.id));
const clusterIds = new Set(demo.clusters.map((c) => c.id));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

describe('demo data agrees with itself', () => {
  it('has unique ids', () => {
    expect(ids.size).toBe(allIdeas.length);
    expect(new Set(allEvolutions.map((e) => e.id)).size).toBe(allEvolutions.length);
  });

  it('references only things that exist', () => {
    const referenced = [
      ...allEvolutions.flatMap((e) => [...e.sourceIdeaIds, ...(e.resultingIdeaId ? [e.resultingIdeaId] : [])]),
      ...demo.interventions.flatMap((i) => i.relatedIdeaIds),
      ...demo.comments.map((c) => c.ideaId),
      ...demo.guardPreviews.map((p) => p.ideaId),
    ];
    expect(referenced.filter((id) => !ids.has(id))).toEqual([]);
    const people = new Set(demo.participants.map((p) => p.id));
    const authors = [...allIdeas.flatMap((i) => i.originParticipantId ?? []), ...demo.comments.map((c) => c.participantId)];
    expect(authors.filter((id) => !people.has(id))).toEqual([]);
    const clusters = [...allIdeas.flatMap((i) => i.clusterId ?? []), ...demo.interventions.flatMap((i) => i.relatedClusterIds)];
    expect(clusters.filter((id) => !clusterIds.has(id))).toEqual([]);
  });

  it('retires every evolved or dropped idea at the stage the change happened', () => {
    for (const e of demo.evolutions) {
      for (const id of e.sourceIdeaIds) {
        expect(demo.ideas.find((i) => i.id === id)?.retiredAt, `${e.id} -> ${id}`).toBe(e.stage);
      }
    }
  });

  it('introduces every derived idea through an evolution', () => {
    for (const idea of demo.ideas.filter((i) => i.introducedAt !== 'baseline')) {
      expect(parentIds(demo, idea.id).length, idea.id).toBeGreaterThan(0);
    }
  });

  it('places each idea nearest its own cluster', () => {
    const originals = demo.ideas.filter((i) => i.introducedAt === 'baseline');
    const centroids = demo.clusters.map((c) => {
      const points = originals.filter((i) => i.clusterId === c.id).map((i) => i.position!);
      return {
        id: c.id,
        point: { x: points.reduce((s, p) => s + p.x, 0) / points.length, y: points.reduce((s, p) => s + p.y, 0) / points.length },
      };
    });
    for (const idea of allIdeas) {
      const nearest = [...centroids].sort((a, b) => distance(idea.position!, a.point) - distance(idea.position!, b.point))[0];
      expect(nearest.id, idea.title).toBe(idea.clusterId);
    }
  });

  it('keeps every final discovery concept and every AI sample inside the AI zone', () => {
    const zone = demo.aiZone!;
    const points = [
      ...activeIdeas(demo, 'final').filter((i) => i.clusterId === 'c-discovery').map((i) => i.position!),
      ...zone.samples.map((s) => s.position),
    ];
    for (const p of points) expect(distance(p, zone.center)).toBeLessThanOrEqual(zone.radius);
  });

  it('survives a round trip through JSON', () => {
    expect(JSON.parse(JSON.stringify(demo))).toEqual(demo);
  });
});
