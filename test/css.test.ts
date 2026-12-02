import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const sheet = readFileSync(new URL('../css/sheet.css', import.meta.url), 'utf8');

describe('css/sheet.css', () => {
    it('reads no variable of a host: only its own --sheet-* and --verse-gutter', () => {
        const used = new Set([...sheet.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1]));

        for (const name of used) {
            assert.match(name ?? '', /^--(sheet-[a-z-]+|verse-gutter)$/, `${name} is a host's variable`);
        }
    });

    it('documents every colour variable it reads', () => {
        for (const name of new Set([...sheet.matchAll(/var\((--sheet-[a-z-]+)/g)].map((match) => match[1]))) {
            assert.ok(sheet.slice(0, sheet.indexOf('.song-sheet {')).includes(name ?? ''), `${name} is described in the header`);
        }
    });

    it('is plain CSS: nothing to load and no font of its own', () => {
        assert.ok(!/@import|url\(|@font-face/.test(sheet));
    });

    it('keeps the rules of the contract: the number of a verse, and a stanza of only chords with none', () => {
        assert.match(sheet, /counter-increment: none/);
        assert.match(sheet, /\.line--chords \.lyr\s*\{\s*display: none/);
    });
});
