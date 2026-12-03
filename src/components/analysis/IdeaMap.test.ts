import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { IdeaMap } from "./IdeaMap";

describe("IdeaMap without a store or a selection handler", () => {
  it("renders as a picture with nothing to press", () => {
    const html = renderToStaticMarkup(createElement(IdeaMap, { session: demoSession, stage: "final" }));
    expect(html).toContain("AI default zone");
    expect(html).toContain('role="img"');
    expect(html).toContain("Mentor-matching module");
    expect(html).not.toContain('role="button"');
    expect(html).not.toContain("tabindex");
  });
});
