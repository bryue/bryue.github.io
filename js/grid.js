// The dots of the name: where they are and which number each one stands for.
// Shared by build.mjs, which draws them, and js/tiles.js, which opens tiles.

// Cells along the side of a tile, and the size of a cell in the open tile's SVG.
export const TILE = 8;
export const CELL = 20;
// How far below the top of its cell a number's baseline sits.
const BASELINE = 16.2;
// The sweep stops on this tile of the middle row. It covers the last N of
// BRANDON in both shapes, so the name stays readable.
export const REST = 7;
const WIDE = { cols: 96, rows: 24, words: [['BRANDON', 3, 4], ['YUE', 69, 4]] };
// On phones a tile is too small to read in place, so its values open in the free
// space beside "YUE", in a box given as [left, top, side] in cells.
const TALL = { cols: 64, rows: 40, words: [['BRANDON', 2, 2], ['YUE', 2, 21]], inset: [47, 21, 16] };

export const SHAPES = { wide: WIDE, tall: TALL };

// An empty strip for a heading that isn't written yet, with a tall marker as
// wide as `marker` cells.
export const BLANK = { cols: 48, rows: 8, marker: 4 };

// Each glyph is 7 cells wide and 16 tall, as [row pattern, repeat count].
const GLYPHS = {
    B: [['######.', 2], ['##...##', 5], ['######.', 2], ['##...##', 5], ['######.', 2]],
    R: [['######.', 2], ['##...##', 5], ['######.', 2], ['##.##..', 2], ['##..##.', 2], ['##...##', 3]],
    A: [['.#####.', 1], ['#######', 1], ['##...##', 6], ['#######', 2], ['##...##', 6]],
    N: [['##...##', 2], ['###..##', 3], ['####.##', 2], ['#######', 2], ['##.####', 2], ['##..###', 3], ['##...##', 2]],
    D: [['#####..', 1], ['######.', 1], ['##...##', 12], ['######.', 1], ['#####..', 1]],
    O: [['.#####.', 1], ['#######', 1], ['##...##', 12], ['#######', 1], ['.#####.', 1]],
    Y: [['##...##', 6], ['###.###', 1], ['.#####.', 1], ['..###..', 8]],
    U: [['##...##', 14], ['#######', 1], ['.#####.', 1]],
    E: [['#######', 2], ['##.....', 5], ['######.', 2], ['##.....', 5], ['#######', 2]],
};

// Small seeded generator, so the dots are the same on every visit.
function seeded(seed) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function buildCells({ cols, rows, words, inset }) {
    const random = seeded(1999);
    // 0 is an empty cell, 1 to 9 a stray value, 11 to 19 a value in a letter.
    const cells = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (random() < 0.13 ? 1 + Math.floor(random() * 9) : 0)));

    for (const [word, left, top] of words) {
        [...word].forEach((letter, i) => {
            const pattern = GLYPHS[letter].flatMap(([row, count]) => Array(count).fill(row));
            pattern.forEach((row, y) => {
                // Clear a one-cell margin so strays never touch a letter.
                for (let x = -1; x <= row.length; x++) {
                    const c = left + i * 9 + x;
                    if (c >= 0 && c < cols) {
                        cells[top + y][c] = row[x] === '#' ? 11 + Math.floor(random() * 9) : 0;
                    }
                }
            });
        });
    }
    if (inset) {
        const [left, top, side] = inset;
        for (let y = top - 1; y <= top + side; y++) cells[y].fill(0, left - 1, left + side + 1);
    }
    return cells;
}

export const tilesAcross = (shape) => shape.cols / TILE;

export const isLetter = (value) => value > 10;

// Where a tile sits, and its numbers as the attributes of two SVG text elements:
// one for the letters, one for the strays. Each digit gets its own position.
export function tileText(cells, shape, tile) {
    const column = tile % tilesAcross(shape);
    const row = Math.floor(tile / tilesAcross(shape));
    const letter = { x: [], y: [], text: '' };
    const stray = { x: [], y: [], text: '' };
    for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
            const value = cells[row * TILE + y][column * TILE + x];
            if (!value) continue;
            const part = isLetter(value) ? letter : stray;
            part.x.push((x + 0.5) * CELL);
            part.y.push(y * CELL + BASELINE);
            part.text += value % 10;
        }
    }
    return { column, row, parts: [letter, stray] };
}
