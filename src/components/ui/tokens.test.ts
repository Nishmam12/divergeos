// The colour pairs the design relies on, checked against the real stylesheet.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = readFileSync(fileURLToPath(new URL('../../app/globals.css', import.meta.url)), 'utf8');
const tokens = new Map([...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

function luminance(name: string): number {
  const hex = tokens.get(name);
  if (!hex) throw new Error(`no --color-${name} in globals.css`);
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('colour tokens', () => {
  it.each([
    ['ink', 'surface'], ['muted', 'surface'], ['muted', 'wash'], ['coral', 'surface'],
    ['surface', 'ink'], ['surface', 'tray'], ['desk-ink', 'desk'],
  ])('%s on %s is readable text', (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('desk lines can be seen on the desk', () => {
    expect(contrast('desk-line', 'desk')).toBeGreaterThanOrEqual(3);
  });
});
