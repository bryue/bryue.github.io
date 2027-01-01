// Writes index.html from src/. Needs only Node: run `node build.mjs` after any
// change in src/ or js/grid.js, or `node build.mjs --check` to see if it is due.
import { readFileSync, writeFileSync } from 'node:fs';
import { drawings } from './src/drawings.mjs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');

// Comments and indentation stay in src/, out of what visitors download.
const style = read('src/style.css').replace(/\/\*.*?\*\//gs, '').replace(/\n\s*/g, '');

const parts = { style, ...drawings };
const html = read('src/index.html')
    .replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Built by build.mjs. Edit src/index.html instead. -->\n')
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (!(key in parts)) throw new Error(`src/index.html asks for an unknown part: ${key}`);
        return parts[key];
    });

if (process.argv.includes('--check')) {
    if (html !== read('index.html')) {
        console.error('index.html is out of date. Run: node build.mjs');
        process.exit(1);
    }
} else {
    writeFileSync(new URL('index.html', import.meta.url), html);
}
