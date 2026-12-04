# mc-chordpro

How a song is written, read, sung and printed for Músicos Católicos, in one place: ChordPro parser, chords and
transposition (Latin and English notation, the spelling of the black keys), the lyrics renderer and its syllable
splitter, the rules the editor applies as a person writes or pastes, and the print layout cascade.

It is pure TypeScript with no framework. The host (an app, a PHP page with a build step) writes only the glue:
the text field, the mounting, the saving.

**The rules are in [`docs/chordpro-contract.md`](docs/chordpro-contract.md).** It is the source of truth; the code and
the tests prove it. A change to a rule is written there in the same change as the code.

## Use

```json
"mc-chordpro": "github:rudypalacios/mc-chordpro#<tag or commit>"
```

`npm install` builds `dist/` (`prepare`). Import by file: `import { parse } from 'mc-chordpro/chordpro/parser'`,
`import { printLayout } from 'mc-chordpro/print/layout'`.

## Layout

| Path | What |
|---|---|
| `src/chordpro/` | Parser, chords, transposition, lyrics HTML, syllables; the editor's pure rules (capitalise, letter case, insert, the format bar's menu, chord builder, places) |
| `css/sheet.css` | The stylesheet of the lyrics on screen (the numbers of the verses, the chords over the words, the label, the chorus's rule). A host sets its colours with `--sheet-*` variables on `.song-sheet`; import it as `mc-chordpro/css/sheet.css` |
| `css/sheet-print.css` | The same lyrics on paper: the chords, the verse numbers, the lyrics-only sheet and the layouts of the print cascade. The page chooses the sheet with `data-print="chords"` or `"lyrics"` on an ancestor of `.song-sheet`; the margins, header and fonts stay the host's. Import it after `sheet.css`, as `mc-chordpro/css/sheet-print.css` |
| `css/lyrics-toolbar.css` + `src/editor/lyrics-toolbar.ts` | The bar of the lyrics box in the editor (the key, "Formato", "Insertar") and the box around it, drawn the same in every host: the host puts the bar (`createLyricsToolbar`) and its `<textarea>` in one `.composer` and sets the `--editor-*` colours on it. Import it as `mc-chordpro/css/lyrics-toolbar.css` and `mc-chordpro/editor/lyrics-toolbar` |
| `css/chord-sheet.css` + `src/editor/chord-sheet.ts`, `sheet-detents.ts`, `chordpro/edit-sheet.ts`, `places.ts` | Putting a chord on a syllable by touching the editor's preview: the places of the preview, and the sheet that opens to build the chord (`createChordSheet`; a handle on a phone, whole from 900px). The host passes what it reads and writes (`chordAt`, `write`, `used`…) and sets the same `--editor-*` colours on an ancestor of the box and the dock; `--edit-foot-h` and `--chord-dock-h` come from its layout. Import `mc-chordpro/css/chord-sheet.css` and `mc-chordpro/editor/chord-sheet` |
| `src/importer.ts`, `src/mass-parts.ts` | Reading a sheet written the usual way (chords on a line above the words, a header such as "ENTRADA: …", verse numbers) into ChordPro: one song or a whole Mass, and what the editor does when a sheet is pasted. `mass-parts.ts` has the names of the parts of the Mass the headers are read against |
| `src/copy-sheet.ts` | What copying a song puts on the clipboard: each chord on a line above the words, over its syllable (`chordsAboveText`), and the listener that does it on a page (`installSheetCopy`). `test/fixtures/copy.json` holds its cases and is shipped (`mc-chordpro/fixtures/copy.json`) for the public site's `song-copy.js` |
| `src/print/layout.ts` | The print cascade: normal, compact, two columns, several pages |
| `test/` | Unit tests (`npm test`); `fixtures/golden.json` is what the public site's PHP and `song.js` answered. It is shipped (`mc-chordpro/fixtures/golden.json`) so the public site's own tests check its PHP and `song.js` against the same file |
| `scripts/fixtures/` | Regenerates the golden file from the public site: `npm run fixtures -- ../musicos-catolicos` |
| `docs/chordpro-contract.md` | The contract |

## Develop

```
npm install
npm run check      # tsc + node --test
npm run build      # dist/
```

## Branches and releases

`develop` is the default branch: every PR goes to it. To cut a release, change `version` in `package.json` on `develop`, then
open a PR from `develop` to `main` and merge it. The `Release` workflow then checks the package, tags `vX.Y.Z` on that merge
commit of `main` (so the tag holds everything that was on `develop`) and writes a GitHub release whose notes list every PR since
the previous release. Consumers pin the tag. It can also be run by hand from Actions, on `main` only.

## License

MIT, see [`LICENSE`](LICENSE).

Not here yet (still in the apps): the print stylesheet (`print.css`, with the fonts), the format bar and the chord sheet, and the
PDF and photo readers (they hand their text to `importer.ts`).
