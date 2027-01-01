// Draws every dot on the site as SVG: the name and the figures.
import { BLANK, CELL, TILE, REST, SHAPES, buildCells, isLetter, tilesAcross, tileText } from '../js/grid.js';

// Size of a cell in the name and the figures, in SVG units.
const UNIT = 10;

const num = (n) => String(+n.toFixed(2)).replace(/^0\./, '.');

// A row of neighbouring dots is one line with a round-capped "0 10" dash, so a
// full block costs a few characters per row. style.css sets the dash. The extra
// 0.1 keeps the last dot from being lost to rounding.
function dots(points) {
    const rows = new Map();
    for (const [x, y] of points) rows.set(y, [...(rows.get(y) ?? []), x]);
    let d = '';
    for (const [y, xs] of [...rows].sort((a, b) => a[0] - b[0])) {
        xs.sort((a, b) => a - b);
        for (let i = 0, start = 0; i < xs.length; i++) {
            if (xs[i + 1] - xs[i] === 1) continue;
            d += `M${num((xs[start] + 0.5) * UNIT)} ${num((y + 0.5) * UNIT)}h${num((i - start) * UNIT + 0.1)}`;
            start = i + 1;
        }
    }
    return d;
}

const path = (points, name) => `<path${name ? ` class="${name}"` : ''} d="${dots(points)}"/>`;

const rect = (x, y, w, h) =>
    `<rect${x ? ` x="${num(x * UNIT)}"` : ''}${y ? ` y="${num(y * UNIT)}"` : ''} width="${w * UNIT}" height="${h * UNIT}"/>`;

const block = (x, y, w, h) =>
    Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w)]);

const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

// --- The name ---

function name(key) {
    const shape = SHAPES[key];
    const cells = buildCells(shape);
    const pick = (test) => cells.flatMap((row, y) => row.flatMap((value, x) => (value && test(value) ? [[x, y]] : [])));
    const { column, row, parts } = tileText(cells, shape, tilesAcross(shape) + REST);
    const tile = (attributes) =>
        `<svg class="tile" viewBox="0 0 ${TILE * CELL} ${TILE * CELL}" ${attributes}>`
        + parts.map(({ x, y, text }, i) => `<text${i ? ' class="aside"' : ''} x="${x.join(' ')}" y="${y.join(' ')}">${text}</text>`).join('')
        + '</svg>';

    const percent = (part, whole) => `${num((part / whole) * 100)}%`;
    let inset = '';
    if (shape.inset) {
        const [x, y, side] = shape.inset;
        inset = tile(`style="left:${percent(x, shape.cols)};top:${percent(y, shape.rows)};width:${percent(side, shape.cols)}"`);
    }
    // The open tile is a layer of its own, so moving it never redraws the name.
    return `<div class="dots ${key}" data-shape="${key}" aria-hidden="true">`
        + `<svg viewBox="0 0 ${shape.cols * UNIT} ${shape.rows * UNIT}">`
        + path(pick((value) => !isLetter(value)), 'stray')
        + path(pick(isLetter))
        + '</svg>'
        + tile(`style="transform:translate(${column * 100}%,${row * 100}%)"`)
        + `${inset}</div>`;
}

// --- The blank heading ---

// The same small dot everywhere, and a marker where writing would start. There is
// nothing to find in it.
function blank() {
    const svg = (cols, name) =>
        `<svg${name ? ` class="${name}"` : ''} viewBox="0 0 ${cols * UNIT} ${BLANK.rows * UNIT}">${path(block(0, 0, cols, BLANK.rows))}</svg>`;
    return `<div class="blank" aria-hidden="true">${svg(BLANK.cols)}${svg(BLANK.marker, 'marker')}</div>`;
}

// --- The figures ---

// `on` are the dots that sit on an orange tile, `off` the others.
function figure(label, [cols, rows], { tiles = [], on = [], off = [], captions = '', below = 0 }) {
    return `<svg class="figure" viewBox="0 0 ${cols * UNIT} ${rows * UNIT + below}" width="${cols * UNIT}" height="${rows * UNIT + below}" role="img" aria-label="${label}">`
        + tiles.map((tile) => rect(...tile)).join('')
        + (on.length ? path(on, 'on') : '')
        + (off.length ? path(off) : '')
        + `${captions}</svg>`;
}

// What one server stores. The pattern itself has no meaning.
const STORED = ['######', '..#..#', '..####', '#..###', '#.#...', '#..#.#'];
const stored = (left) => STORED.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [[left + x, y]] : [])));

export const drawings = {
    wide: name('wide'),
    tall: name('tall'),
    blank: blank(),

    agents: figure('Three blocks of dots, two of them filled in', [20, 6], {
        tiles: [[0, 0, 6, 6], [7, 0, 6, 6]],
        on: [...block(0, 0, 6, 6), ...block(7, 0, 6, 6)],
        off: block(14, 0, 6, 6),
    }),
    months: figure('Seven months from July 2023 to January 2024, with the first and last filled in', [20, 2], {
        tiles: [[0, 0, 2, 2], [18, 0, 2, 2]],
        on: [...block(0, 0, 2, 2), ...block(18, 0, 2, 2)],
        off: times(5, (i) => block((i + 1) * 3, 0, 2, 2)).flat(),
        captions: '<text x="0" y="31">Jul 2023</text><text x="200" y="31" text-anchor="end">Jan 2024</text>',
        below: 13,
    }),
    partners: figure('Four blocks of dots and a fifth that is filled in', [20, 3], {
        tiles: [[16, 0, 3, 3]],
        on: block(16, 0, 3, 3),
        off: times(4, (i) => block(i * 4, 0, 3, 3)).flat(),
    }),
    shared: figure('Five columns of dots standing on one shared base', [20, 6], {
        tiles: [[0, 4, 19, 2]],
        on: block(0, 4, 19, 2),
        off: times(5, (i) => block(i * 4, 0, 3, 4)).flat(),
    }),
    ppat: figure('Twenty dots above six filled squares', [20, 5], {
        tiles: times(6, (i) => [i * 3.6, 3, 2, 2]),
        off: block(0, 0, 20, 1),
    }),
    class: figure('Thirty dots', [20, 3], { off: block(0, 0, 10, 3) }),
    raft: figure('The same pattern of dots copied three times', [20, 6], {
        tiles: [[0, 0, 6, 6]],
        on: stored(0),
        off: [...stored(7), ...stored(14)],
    }),
    journal: figure('One hundred dots on a single filled block', [20, 5], {
        tiles: [[0, 0, 20, 5]],
        on: block(0, 0, 20, 5),
    }),
    locks: figure('Five filled squares, then one that is free', [20, 2], {
        tiles: times(5, (i) => [i * 3.6, 0, 2, 2]),
        on: times(5, (i) => block(i * 3.6, 0, 2, 2)).flat(),
        off: block(18, 0, 2, 2),
    }),
};
