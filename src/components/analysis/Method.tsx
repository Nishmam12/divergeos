import type { ThinkingSession } from "@/types";

const TERMS: [string, string][] = [
  ["Direction", "A group of related ideas. In this prototype each idea's group was set by hand."],
  ["Starting directions represented", "Of the directions the starting ideas covered, how many still hold at least one current idea."],
  ["Largest direction", "The share of grouped current ideas that sit in the biggest group."],
  ["Evenness", "Normalised entropy of the group sizes, from 0 to 1. It looks only at groups that still have ideas, so read it together with the number of directions."],
  ["Retained", "A starting idea counts if it, or anything made from it, is still current."],
  ["Moved or dropped", "Read from the recorded history of each idea: which change put it in another group, or removed it."],
];

export function Method({ session }: { session: ThinkingSession }) {
  const zone = session.aiZone;
  return (
    <div className="space-y-4 text-sm">
      <p>
        These are indicators of how varied a set of ideas is. They do not measure creativity, quality or usefulness, and a team
        that narrows down may be doing the right thing. Nothing here scores or ranks a person.
      </p>
      <p>
        <strong>All figures are simple counts over hand-labelled data.</strong> No AI model, embedding or clustering runs in this
        prototype.
      </p>
      <dl className="space-y-3">
        {TERMS.map(([term, meaning]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd className="text-muted">{meaning}</dd>
          </div>
        ))}
        {zone && (
          <div>
            <dt className="font-semibold">AI default zone</dt>
            <dd className="text-muted">
              Meant to show where generic AI answers to the same problem fall. The circle and these samples were written by hand to
              illustrate it:
              <ul className="mt-1 list-disc pl-5">
                {zone.samples.map((sample) => (
                  <li key={sample.id}>{sample.text}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
      <p className="text-muted">The build phase plans to place and group ideas from their meaning, with people able to correct it.</p>
    </div>
  );
}
