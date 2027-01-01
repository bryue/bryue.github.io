// The hero: "BRANDON YUE" drawn in dots, where each dot stands for a number.
// One tile is open and shows its numbers. See docs/DESIGN.md.

const TILE = 8;
// The sweep stops on this tile of the middle row. It covers the last N of
// BRANDON in both shapes, so the name stays readable.
const REST = 7;
const WIDE = { cols: 96, rows: 24, words: [['BRANDON', 3, 4], ['YUE', 69, 4]] };
// On phones a tile is too small to read in place, so its values open in the free
// space beside "YUE", in a box given as [left, top, side] in cells.
const TALL = { cols: 64, rows: 40, words: [['BRANDON', 2, 2], ['YUE', 2, 21]], inset: [47, 21, 16] };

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

function buildCells({ cols, rows, words, inset }) {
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

export function init() {
    const hero = document.querySelector('.nameplate');
    const canvas = hero?.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const narrow = window.matchMedia('(max-width: 760px)');
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    let shape, cells, cell, open, timer;

    const tilesAcross = () => shape.cols / TILE;

    function layout() {
        const next = narrow.matches ? TALL : WIDE;
        if (next !== shape) {
            shape = next;
            cells = buildCells(shape);
            open = tilesAcross() + REST;
        }
        const width = hero.clientWidth;
        const ratio = Math.min(window.devicePixelRatio || 1, 3);
        cell = width / shape.cols;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(cell * shape.rows * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw();
    }

    function draw() {
        const style = getComputedStyle(hero);
        const color = (name) => style.getPropertyValue(name).trim();
        ctx.clearRect(0, 0, hero.clientWidth, cell * shape.rows);

        for (const inLetter of [false, true]) {
            ctx.fillStyle = color(inLetter ? '--dots-letter' : '--dots-stray');
            ctx.beginPath();
            cells.forEach((row, y) => row.forEach((value, x) => {
                if (!value || value > 10 !== inLetter) return;
                const r = cell * (inLetter ? 0.43 : 0.18);
                const cx = (x + 0.5) * cell;
                const cy = (y + 0.5) * cell;
                ctx.moveTo(cx + r, cy);
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
            }));
            ctx.fill();
        }
        drawOpenTile(color);
    }

    function drawOpenTile(color) {
        const col = (open % tilesAcross()) * TILE;
        const row = Math.floor(open / tilesAcross()) * TILE;
        const inside = cells.slice(row, row + TILE).map((line) => line.slice(col, col + TILE));

        ctx.fillStyle = color('--dots-tile');
        ctx.fillRect(col * cell, row * cell, TILE * cell, TILE * cell);

        if (shape.inset) {
            const [left, top, side] = shape.inset;
            ctx.fillRect(left * cell, top * cell, side * cell, side * cell);
            drawValues(inside, left * cell, top * cell, (side / TILE) * cell, color);
        }
        drawValues(inside, col * cell, row * cell, cell, color);
    }

    function drawValues(inside, left, top, size, color) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${size * 0.92}px "Instrument Sans", sans-serif`;
        inside.forEach((line, y) => line.forEach((value, x) => {
            if (!value) return;
            ctx.fillStyle = color(value > 10 ? '--dots-value' : '--dots-value-stray');
            ctx.fillText(value % 10, left + (x + 0.5) * size, top + (y + 0.54) * size);
        }));
    }

    function openTile(tile) {
        if (tile === open) return;
        open = tile;
        draw();
    }

    function openAt(event) {
        clearInterval(timer);
        const box = canvas.getBoundingClientRect();
        const x = Math.floor((event.clientX - box.left) / (cell * TILE));
        const y = Math.floor((event.clientY - box.top) / (cell * TILE));
        if (x < 0 || y < 0 || x >= tilesAcross() || y >= shape.rows / TILE) return;
        if (shape.inset && x * TILE >= shape.inset[0] - TILE && y * TILE >= shape.inset[1] - TILE) return;
        openTile(y * tilesAcross() + x);
    }

    // One short pass along the middle of the name, then it rests.
    function sweep() {
        let step = 0;
        openTile(tilesAcross());
        timer = setInterval(() => {
            step++;
            openTile(tilesAcross() + step);
            if (step === REST) clearInterval(timer);
        }, 350);
    }

    hero.classList.add('is-drawn');
    layout();
    new ResizeObserver(layout).observe(hero);
    dark.addEventListener('change', draw);
    document.fonts?.ready.then(draw);
    canvas.addEventListener('pointermove', openAt);
    canvas.addEventListener('pointerdown', openAt);
    if (!still.matches) sweep();
}
