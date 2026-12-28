import { groundColor, sceneSvg, weatherSvg, WORLDS } from '@/worlds/scene';

describe('sceneSvg', () => {
  test('draws a different scene for each world', () => {
    const scenes = WORLDS.map((world) => sceneSvg(world, 1));

    expect(new Set(scenes).size).toBe(WORLDS.length);
  });

  test('keeps the world and fills the sun between two books of one saga', () => {
    const first = sceneSvg('ash', 1 / 3);
    const last = sceneSvg('ash', 1);

    expect(first).not.toBe(last);
    expect(first.replace(/<path data-lit.*?\/>/, '')).toBe(
      last.replace(/<path data-lit.*?\/>/, ''),
    );
  });

  test('names the sky of each world differently, so two drawings on one screen do not mix', () => {
    const names = WORLDS.map(
      (world) => sceneSvg(world, 1).match(/<linearGradient id="(.*?)"/)?.[1],
    );

    expect(new Set(names).size).toBe(WORLDS.length);
  });

  test('draws the plain world when it does not know the name', () => {
    expect(sceneSvg('from a newer app', 1)).toBe(sceneSvg('plain', 1));
    expect(weatherSvg('from a newer app')).toBe(weatherSvg('plain'));
    expect(groundColor('from a newer app')).toBe(groundColor('plain'));
  });
});
