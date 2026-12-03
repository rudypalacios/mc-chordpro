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

const print = readFileSync(new URL('../css/sheet-print.css', import.meta.url), 'utf8');

describe('css/sheet-print.css', () => {
    it('is only the paper rules of the lyrics: inside @media print, with no selector of a host', () => {
        const rules = print.slice(print.indexOf('@media print'));
        assert.ok(rules.startsWith('@media print {'));
        assert.ok(print.indexOf('@media', print.indexOf('@media print') + 1) === -1, 'one media block');
        assert.ok(!/\.print-page|\.song-page|#print-root|#app|@page/.test(rules), 'a host selector or @page');
        assert.ok(!/@import|url\(|@font-face/.test(print), 'it loads nothing and chooses no font');
    });

    it('reads one variable of a host, --sheet-print-rule, with a default', () => {
        const own = new Set([...print.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
        const fromHost = [...new Set([...print.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1]))].filter((name) => !own.has(name));
        assert.deepEqual(fromHost, ['--sheet-print-rule']);
        assert.match(print, /var\(--sheet-print-rule, #999\)/);
    });

    it('chooses the sheet by data-print on any ancestor, for the two versions and the three layouts', () => {
        for (const version of ['chords', 'lyrics']) {
            assert.match(print, new RegExp(`\\[data-print="${version}"\\]`));
            for (const layout of ['compact', 'columns', 'pages']) {
                assert.match(print, new RegExp(`song-sheet--${layout}-${version}`));
            }
        }
    });

    it('keeps the verse numbers and the chord-only stanza of the contract on paper', () => {
        assert.match(print, /counter-increment: none/);
        assert.match(print, /\.line--chords \.lyr\s*\{\s*display: none/);
        assert.match(print, /content: counter\(verse\) "\."/);
    });
});

const toolbar = readFileSync(new URL('../css/lyrics-toolbar.css', import.meta.url), 'utf8');

describe('css/lyrics-toolbar.css', () => {
    it('reads no variable of a host: only its own --editor-* (and --sheet-label-*, which it sets)', () => {
        const used = new Set([...toolbar.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1]));

        for (const name of used) {
            assert.match(name ?? '', /^--(editor-[a-z-]+|sheet-label-(bg|fg))$/, `${name} is a host's variable`);
        }
    });

    it('documents every colour variable it reads, and every use has a default', () => {
        const header = toolbar.slice(0, toolbar.indexOf('.composer {'));
        for (const name of new Set([...toolbar.matchAll(/var\((--editor-[a-z-]+)/g)].map((match) => match[1]))) {
            assert.ok(header.includes(name ?? ''), `${name} is described in the header`);
        }
        assert.deepEqual([...toolbar.matchAll(/var\(--editor-[a-z-]+\)/g)], [], 'a use with no default');
    });

    it('is plain CSS: nothing to load and no font of its own', () => {
        assert.ok(!/@import|url\(|@font-face/.test(toolbar));
    });
});

const chordSheet = readFileSync(new URL('../css/chord-sheet.css', import.meta.url), 'utf8');

describe('css/chord-sheet.css', () => {
    it('reads no variable of a host but --editor-* (each use with a default) and the two of its layout', () => {
        const used = new Set([...chordSheet.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1]));

        for (const name of used) {
            assert.match(name ?? '', /^--(editor-[a-z-]+|edit-foot-h|chord-dock-h)$/, `${name} is a host's variable`);
        }
        assert.deepEqual([...chordSheet.matchAll(/var\(--editor-[a-z-]+\)/g)], [], 'a use with no default');
    });

    it('documents what it reads, and is plain CSS that loads nothing', () => {
        const header = chordSheet.slice(0, chordSheet.indexOf('*/'));
        for (const name of ['--edit-foot-h', '--chord-dock-h', '--editor-on-accent']) {
            assert.ok(header.includes(name), `${name} is described in the header`);
        }
        assert.ok(!/@import|url\(|@font-face/.test(chordSheet));
    });

    it('keeps the places of the preview and the two ways of showing the sheet: a handle on a phone, whole from 900px', () => {
        assert.match(chordSheet, /\.song-sheet--edit \.seg\[data-place\]/);
        assert.match(chordSheet, /@media \(min-width: 900px\)/);
    });
});
