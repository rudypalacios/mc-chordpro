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
| `src/chordpro/` | Parser, chords, transposition, lyrics HTML, syllables; the editor's pure rules (capitalise, letter case, insert, chord builder, places) |
| `src/print/layout.ts` | The print cascade: normal, compact, two columns, several pages |
| `test/` | Unit tests (`npm test`); `fixtures/golden.json` is what the public site's PHP and `song.js` answered |
| `scripts/fixtures/` | Regenerates the golden file from the public site: `npm run fixtures -- ../musicos-catolicos` |
| `docs/chordpro-contract.md` | The contract |

## Develop

```
npm install
npm run check      # tsc + node --test
npm run build      # dist/
```

## Releases

A version is a tag `vX.Y.Z` with a GitHub release whose notes list what it includes. Change `version` in `package.json`
in a PR; when it is merged to `main`, the `Release` workflow checks the package, tags it and writes the release (it can also be run
by hand from Actions). Consumers pin the tag.

## License

MIT, see [`LICENSE`](LICENSE).

Not here yet (still in the apps): the stylesheets (`sheet.css`, `print.css`), the format bar and the chord sheet, and the
PDF and photo importers.
