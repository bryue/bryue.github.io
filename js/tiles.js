// Opens the tile under the pointer. The page is complete without this script:
// build.mjs has already drawn the name with its resting tile.
import { BLANK, SHAPES, TILE, REST, buildCells, tilesAcross, tileText } from './grid.js';

const SWEEP_STEP = 350;
let sweep;

// Calls open with the column and row of the tile under the pointer.
function follow(area, across, down, open) {
    function openAt(event) {
        const box = area.getBoundingClientRect();
        const x = Math.floor(((event.clientX - box.left) / box.width) * across);
        const y = Math.floor(((event.clientY - box.top) / box.height) * down);
        if (x >= 0 && y >= 0 && x < across && y < down) open(x, y);
    }
    area.addEventListener('pointermove', openAt);
    area.addEventListener('pointerdown', openAt);
}

const moveTile = (tile, column, row) => {
    tile.style.transform = `translate(${column * 100}%,${row * 100}%)`;
};

function connect(name) {
    const shape = SHAPES[name.dataset.shape];
    // The tile that moves comes first. On phones a second one repeats it larger.
    const tiles = [...name.querySelectorAll('.tile')];
    const texts = tiles.map((tile) => tile.querySelectorAll('text'));
    const across = tilesAcross(shape);
    let cells;
    let current = across + REST;

    function open(index) {
        if (index === current) return;
        current = index;
        cells ??= buildCells(shape);
        const { column, row, parts } = tileText(cells, shape, index);
        moveTile(tiles[0], column, row);
        parts.forEach(({ x, y, text }, i) => {
            for (const pair of texts) {
                pair[i].setAttribute('x', x.join(' '));
                pair[i].setAttribute('y', y.join(' '));
                pair[i].textContent = text;
            }
        });
    }

    follow(name, across, shape.rows / TILE, (x, y) => {
        clearInterval(sweep);
        // The larger copy isn't itself a tile.
        if (shape.inset && x * TILE >= shape.inset[0] - TILE && y * TILE >= shape.inset[1] - TILE) return;
        open(y * across + x);
    });

    // One short pass along the middle of the name, then it rests.
    return () => {
        let step = 0;
        open(across);
        sweep = setInterval(() => {
            step++;
            open(across + step);
            if (step === REST) clearInterval(sweep);
        }, SWEEP_STEP);
    };
}

// The stylesheet shows one of the two shapes, and only that one sweeps.
for (const name of document.querySelectorAll('.dots')) {
    const start = connect(name);
    const visible = name.getClientRects().length > 0;
    if (visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) start();
}

for (const blank of document.querySelectorAll('.blank')) {
    const marker = blank.querySelector('.marker');
    follow(blank, BLANK.cols / BLANK.marker, 1, (column) => moveTile(marker, column, 0));
}
