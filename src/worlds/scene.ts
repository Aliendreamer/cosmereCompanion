// The world of each saga, drawn as SVG for covers and book pages: a sky, a sun or moon, the ground and the weather.
// Ported from the approved mockup, docs/design/mockup.html. The drawings are our own; no official art is used.

type Colors = {
  skyTop: string;
  skyBottom: string;
  // The lit and the dark part of the sun or moon.
  lit: string;
  unlit: string;
  far: string;
  near: string;
  title: string;
};

type World = {
  colors: Colors;
  behind?: (colors: Colors) => string;
  ground: (colors: Colors) => string;
  weather?: () => string;
};

const WIDTH = 120;
const HEIGHT = 180;
const SUN = 27;

// The same scattered points every time, so a cover never changes between two looks at it.
function scatter(count: number, draw: (x: number, y: number, i: number) => string): string {
  return Array.from({ length: count }, (_, i) =>
    draw((i * 47 + 13) % 120, (i * 71 + 29) % 150, i),
  ).join('');
}

function shape(d: string, fill: string): string {
  return `<path d="${d}" fill="${fill}"/>`;
}

function line(d: string, color: string, width: number, opacity = 1): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
}

function dot(x: number, y: number, r: number, fill: string, opacity = 1): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`;
}

// Flat-topped buildings, each as [left, width, top].
function towers(buildings: [number, number, number][], fill: string): string {
  return shape(buildings.map(([x, w, y]) => `M${x} 180V${y}h${w}V180z`).join(''), fill);
}

const PLAIN: World = {
  colors: {
    skyTop: '#7d3420',
    skyBottom: '#d9743f',
    lit: '#ffe6b8',
    unlit: '#93401f',
    far: '#a04a27',
    near: '#5a2415',
    title: '#ffeed2',
  },
  ground: (colors) =>
    shape('M0 128q40-16 120 0v52H0z', colors.far) + shape('M0 146q60-12 120 0v34H0z', colors.near),
};

const DRAWN: Record<string, World> = {
  ash: {
    colors: {
      skyTop: '#3a3234',
      skyBottom: '#8d4334',
      lit: '#e8593a',
      unlit: '#5e2a26',
      far: '#4b3b3b',
      near: '#211c1e',
      title: '#f3ddd2',
    },
    ground: (colors) =>
      shape(
        'M0 122l8-4 3-22 3 22 9 3 4-34 4 34 12 4 5-26 4 27 16 2 4-40 4 40 13 2 4-24 4 23 23 3v60H0z',
        colors.far,
      ) + shape('M0 142q30-14 62-3t58-5v46H0z', colors.near),
    weather: () => scatter(46, (x, y, i) => dot(x, y, 0.7 + (i % 3) * 0.55, '#d9cfca', 0.75)),
  },
  mist: {
    colors: {
      skyTop: '#2f3b4a',
      skyBottom: '#b98a5e',
      lit: '#fbe3b0',
      unlit: '#8a6a4c',
      far: '#5a5552',
      near: '#25272e',
      title: '#fdeccb',
    },
    ground: (colors) =>
      towers(
        [
          [4, 13, 112],
          [20, 7, 92],
          [30, 19, 118],
          [54, 6, 86],
          [63, 16, 108],
          [84, 8, 96],
          [96, 20, 114],
        ],
        colors.far,
      ) + shape('M0 140h120v40H0z', colors.near),
    weather: () =>
      line(
        'M-5 96q30-12 60 0t70-2M-5 116q34 10 64 0t66 2M-5 132q28-9 62 0t70-3',
        '#f4ead9',
        7,
        0.32,
      ),
  },
  storm: {
    colors: {
      skyTop: '#152a4e',
      skyBottom: '#4f7fa8',
      lit: '#dcecf5',
      unlit: '#2a4a72',
      far: '#3b5877',
      near: '#16253d',
      title: '#e6f2fa',
    },
    behind: () => line('M88 0L74 34h14L70 74', '#fff6c9', 2.4),
    ground: (colors) =>
      shape('M0 118h26l5 62H0zM38 108h34l4 72H32zM84 116h36v64H80z', colors.far) +
      shape('M0 146h44l6 34H0zM60 138h60v42H54z', colors.near),
    weather: () => scatter(34, (x, y) => line('M' + x + ' ' + y + 'l-5 13', '#dcecf5', 1, 0.55)),
  },
  spores: {
    colors: {
      skyTop: '#8fd6cf',
      skyBottom: '#f6e7b4',
      lit: '#fff8dc',
      unlit: '#d8c98a',
      far: '#2f9a68',
      near: '#0f6143',
      title: '#f3fff0',
    },
    ground: (colors) =>
      shape('M0 116q15-10 30 0t30 0 30 0 30 0v64H0z', colors.far) +
      shape('M0 138q20-12 40 0t40 0 40 0v42H0z', colors.near) +
      shape('M50 112l22 0-5 9H55zM60 82v28h15z', '#5b3326'),
    weather: () =>
      scatter(26, (x, y, i) => (i % 2 ? dot(x, y * 0.6 + 60, 1.3, '#c9f5cf', 0.9) : '')),
  },
  lines: {
    colors: {
      skyTop: '#1c1533',
      skyBottom: '#43204f',
      lit: '#e8e3f2',
      unlit: '#4c3b66',
      far: '#2b2140',
      near: '#120e22',
      title: '#ffe9fb',
    },
    ground: (colors) =>
      shape('M0 128h120v52H0z', colors.far) +
      shape('M0 150l24-12 24 12 24-12 24 12 24-12v42H0z', colors.near),
    weather: () =>
      line('M-4 26q34 22 62 8t66 10', '#ff4fb0', 2.6) +
      line('M-4 38q30 20 64 6t64 12', '#39d6e6', 2.6),
  },
  rivers: {
    colors: {
      skyTop: '#9fbbd9',
      skyBottom: '#eef0f8',
      lit: '#ffffff',
      unlit: '#b4bfd6',
      far: '#e4e9f4',
      near: '#34436b',
      title: '#f4f6ff',
    },
    ground: (colors) =>
      shape('M0 116q40-14 70-4t50-4v72H0z', colors.far) +
      shape('M58 110q-22 16 4 30t-26 40h40q22-26-2-42t0-28z', '#7b3fb5') +
      shape('M92 108q-10 20 10 34t8 38h18v-72z', '#d8463f') +
      shape('M0 148q60-14 120 0v32H0z', colors.near),
    weather: () => scatter(34, (x, y, i) => dot(x, y, 1 + (i % 2) * 0.6, '#fff')),
  },
  walls: {
    colors: {
      skyTop: '#26364f',
      skyBottom: '#8fa9bd',
      lit: '#fdf6da',
      unlit: '#6f86a0',
      far: '#dfe6ea',
      near: '#2c3b50',
      title: '#fdf6e2',
    },
    ground: (colors) =>
      shape('M0 122h10v-14h10v14h14V96h12v26h12V84h14v38h12V98h12v24h12v-12h12v70H0z', colors.far) +
      shape('M0 146q60-14 120 0v34H0z', colors.near),
    weather: () => scatter(14, (x, y, i) => dot(x, y * 0.5, 1.1, '#fff')),
  },
  colours: {
    colors: {
      skyTop: '#f2b134',
      skyBottom: '#f7d98c',
      lit: '#fff6df',
      unlit: '#e0a63a',
      far: '#d2335c',
      near: '#1f5fa8',
      title: '#ffffff',
    },
    ground: (colors) =>
      shape('M0 112q30-20 60 0t60 0v68H0z', colors.far) +
      shape('M0 126q30-20 60 0t60 0v54H0z', '#1c9a8c') +
      shape('M0 142q30-20 60 0t60 0v38H0z', colors.near),
  },
  blaze: {
    colors: {
      skyTop: '#ffb347',
      skyBottom: '#ffe9a8',
      lit: '#fffdf0',
      unlit: '#ffd36b',
      far: '#b3452a',
      near: '#4a1a18',
      title: '#fff0cf',
    },
    behind: () =>
      scatter(
        12,
        (x, y, i) =>
          '<path transform="translate(60 74) rotate(' +
          i * 30 +
          ')" d="M-3 -40L0 -62 3 -40z" fill="#fff6d0"/>',
      ),
    ground: (colors) =>
      shape('M0 118l26-6 20 8 28-10 46 9v61H0z', colors.far) +
      shape('M0 142l34-8 30 9 56-10v47H0z', colors.near),
  },
  embers: {
    colors: {
      skyTop: '#0d1520',
      skyBottom: '#1d3340',
      lit: '#7fb2b8',
      unlit: '#1f3a46',
      far: '#14252f',
      near: '#060b11',
      title: '#ffd9b0',
    },
    ground: (colors) =>
      shape('M34 124q12-24 26-18t28 18z', colors.near) +
      shape('M0 122h120v58H0z', colors.far) +
      shape('M0 146h120v34H0z', colors.near),
    weather: () => scatter(24, (x, y, i) => dot(x, y, 0.8 + (i % 3) * 0.5, '#ff8a3d')),
  },
  city: {
    colors: {
      skyTop: '#2a0f1c',
      skyBottom: '#a8283a',
      lit: '#ffd9cc',
      unlit: '#6e1d2e',
      far: '#4a1626',
      near: '#180a12',
      title: '#ffe3da',
    },
    ground: (colors) =>
      towers(
        [
          [0, 20, 104],
          [23, 15, 84],
          [41, 22, 110],
          [66, 14, 78],
          [83, 18, 98],
          [103, 17, 88],
        ],
        colors.far,
      ) +
      towers(
        [
          [8, 26, 130],
          [42, 30, 136],
          [80, 34, 128],
        ],
        colors.near,
      ) +
      scatter(
        30,
        (x, y, i) =>
          '<rect x="' +
          x +
          '" y="' +
          (y * 0.38 + 88) +
          '" width="2.4" height="3.2" fill="#ffcf7a" opacity=".85"/>',
      ),
    weather: () => line('M-5 120q34 9 64 0t66 3', '#ffd9cc', 6, 0.22),
  },
  debris: {
    colors: {
      skyTop: '#0f1f3d',
      skyBottom: '#3f7f9c',
      lit: '#fdf0cd',
      unlit: '#23486a',
      far: '#a7643f',
      near: '#4d2a22',
      title: '#fff3d9',
    },
    behind: () => scatter(28, (x, y) => dot(x, y * 0.7, 0.9, '#fff')),
    ground: (colors) =>
      shape('M0 132l20-10 26 6 24-14 28 12 22-6v60H0z', colors.far) +
      shape('M0 150l36-8 30 8 54-10v40H0z', colors.near),
    weather: () =>
      scatter(
        9,
        (x, y, i) =>
          '<path transform="translate(' +
          x +
          ' ' +
          (y * 0.22 + 8) +
          ') rotate(' +
          i * 40 +
          ')" d="M-5 -2L3 -4 6 2 -2 4z" fill="#93a9b8"/>',
      ),
  },
  steel: {
    colors: {
      skyTop: '#4a545c',
      skyBottom: '#a9b4ba',
      lit: '#e2412f',
      unlit: '#7a2c28',
      far: '#6f7b83',
      near: '#2a3137',
      title: '#f4f7f8',
    },
    ground: (colors) =>
      towers(
        [
          [2, 16, 92],
          [21, 20, 72],
          [44, 14, 100],
          [61, 22, 80],
          [86, 13, 62],
          [102, 18, 96],
        ],
        colors.far,
      ) +
      towers(
        [
          [0, 34, 132],
          [38, 28, 124],
          [72, 48, 134],
        ],
        colors.near,
      ),
    weather: () => line('M10 96v40M31 76v50M72 84v44M92 66v60', '#dfe6ea', 1.2, 0.5),
  },
  plain: PLAIN,
};

export const WORLDS = Object.keys(DRAWN);

// Content can name a world this version of the app does not have yet.
function find(world: string): World {
  return DRAWN[world] ?? PLAIN;
}

// The sun or moon, lit from the right by "fullness" (0 to 1).
function sun({ lit, unlit }: Colors, fullness: number): string {
  const curve = Math.abs(1 - 2 * fullness) * SUN;
  const sweep = fullness < 0.5 ? 0 : 1;
  return (
    `<g transform="translate(60 74)"><circle r="${SUN}" fill="${unlit}"/>` +
    `<path data-lit="1" d="M0 -${SUN}A${SUN} ${SUN} 0 0 1 0 ${SUN}A${curve} ${SUN} 0 0 ${sweep} 0 -${SUN}Z" fill="${lit}"/></g>`
  );
}

export function sceneSvg(world: string, fullness: number): string {
  const { colors, behind, ground, weather } = find(world);
  // Drawings on one screen can share their names, so the sky is named after its colour.
  const sky = `sky-${colors.skyTop.slice(1)}`;
  return [
    `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">`,
    `<defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1">`,
    `<stop offset="0" stop-color="${colors.skyTop}"/><stop offset="0.75" stop-color="${colors.skyBottom}"/>`,
    `</linearGradient></defs><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${sky})"/>`,
    behind?.(colors) ?? '',
    sun(colors, fullness),
    ground(colors),
    weather?.() ?? '',
    '</svg>',
  ].join('');
}

// Only the weather, in small, to drift across the top of a book page.
export function weatherSvg(world: string): string {
  const weather = find(world).weather?.() ?? '';
  const half = (x: number) => `<g transform="translate(${x} 0) scale(0.5)">${weather}</g>`;
  return `<svg viewBox="0 0 120 75" preserveAspectRatio="xMidYMin slice">${half(0)}${half(60)}</svg>`;
}

export function groundColor(world: string): string {
  return find(world).colors.near;
}

export function titleColor(world: string): string {
  return find(world).colors.title;
}
