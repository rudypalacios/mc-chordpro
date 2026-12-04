# The ChordPro contract

One song, written once, must **read, sing and print the same** in the three places that handle it:

| Place | Repo | Language | What it does with a song |
|---|---|---|---|
| **Lista** | `lista.musicos-catolicos.com` | TypeScript, in the browser, offline | Writes (new song, edit, paste, import), reads, sings, prints |
| **The public site** | `musicos-catolicos` | PHP on the server, `song.js` in the browser | Reads and prints. Its HTML is what search engines and AdSense see, so it stays drawn by the server |
| **The admin** | `mc.musicos-catolicos` | PHP | Writes (the form of a song). Today it keeps the text as typed and never reads it |

**Authority (the owner, 2026-12-02): Lista's behaviour decides.** Where the others differ, they change, not Lista.
(Until now the public site was called the reference for parsing; this document replaces that: the public site's PHP
is where Lista's rules are *carried to*, and the two were identical on parsing, chords, HTML and print layout when
this was written.)

The rules are two groups, which the owner names "backend" and "frontend":

- **Input (§2):** what happens when a person writes, pastes or edits a song, and what the preview shows. Lista:
  *Canto nuevo* / *Editar canto*. Admin: the song's form.
- **Output (§3):** how a stored song is read, shown, sung and printed. Lista: the song's view, a list, singing,
  print. Public site: the song's page and its printouts.

A rule is **done** in a place only when a test there proves it. §4 says what proves what today, and §5 what is
still unproven or different.

---

## 1. What is stored

- The song's text is **ChordPro** (the subset in `web/src/chordpro/parser.ts`, which says each directive).
- **Chords are stored in English notation** (`C`, `F#m7`, `D/F#`). People see Latin by default; both are a view.
- Lines end in `\n`; the text is trimmed; an empty text is stored as nothing. (The admin already does this.)
- **The parser reads, it never repairs.** It takes only capitals and the English names. Everything sloppy is
  fixed *before* the text is stored (§2), never by the parser: `[c]`, `[Sol]`, `A-` are normalised by the editor
  or the importer, and a bracket that is not wholly a chord (`[bis]`, `[x2]`) stays as written.

## 2. Input rules (writing)

| ID | Rule | Where it lives in Lista |
|---|---|---|
| **I1** | A chord typed with a lowercase letter (`[c]`, `[am7]`, `[g/b]`, `[(g)]`) is capitalised when the editor previews and saves. A bracket that is not wholly a chord is left alone. | `chordpro/capitalise.ts` |
| **I2** | A chord typed in Latin (`[Sol]`, `[MIm]`, `[SOL]`) is stored in English. `Fa` followed by `dd`/`ug` stays English (`Fadd9`, `Faug`). | `chord.ts` `english()`, `importer.ts` |
| **I3** | Paste of a sheet with the **chords on their own line above the words** becomes ChordPro: each chord goes into the line at the column it was over, snapped to a syllable. Header `ENTRADA: Título` gives the title (and the Mass part); `1.` / `2)` before a line becomes `{c: Verso N}`; `Coro`, `Puente`… on a line of their own become sections; `A-` is `Am`; Latin in any case is English; a chord in parentheses keeps them. Nothing the person wrote is dropped; what is unsure is reported in words; the conversion can be undone. | `importer.ts` (`convertPastedSheet`, `importChordsOverLyrics`) |
| **I4** | A whole sheet read from a **PDF** or a **photo** reaches I3 as text. (Client only, WebAssembly; **not** carried to PHP, and the owner postponed any work on it, 2026-12-02.) | `pdf/`, `ocr/` |
| **I5** | **Changing the key in the editor writes the new key into the text**: every bracket that is wholly a chord (also `[(D)]`, also typed in Latin) and the `{key: …}` directive move; the rest is left byte for byte. | `chordpro/transpose-body.ts` |
| **I6** | The preview is the reading view drawn by the same renderer (`sheetHtml`); it only cuts each line at its syllables so a chord can be put on one by touching it. | `chordpro/edit-sheet.ts`, `places.ts` |
| **I7** | Editor tools: insert a section, a note, a chorus, capo, tempo, time; change the case of the words (not of chords or directives); a chord built from note, accidental, number, terms and bass. | `insert.ts`, `letter-case.ts`, `chord-builder.ts`, `format-bar.ts` (the menu "Formato" / "Insertar": its entries and how they edit a field), `editor/lyrics-toolbar.ts` + `lyrics-toolbar.css` (the bar that shows it, the same in every host), `editor/chord-sheet.ts` + `chord-sheet.css` (a chord put on a syllable of the preview, `edit-sheet.ts`, `places.ts`) |

I6 and I7 are about the *editor's interface*, not about what a song means; a place may offer them or not without
making a song read differently. I1 to I5 change **what is stored**, so a place that writes songs must do them or
the same input would be stored differently.

## 3. Output rules (reading, singing, printing)

| ID | Rule | Where in Lista |
|---|---|---|
| **O1** | Parsing: directives, the kind of each section (verse, chorus, other), labels, annotations, comments. | `parser.ts` |
| **O2** | Chord names: English ⇄ Latin, the key a chord stands for, `maj` is not minor, a bass note. | `chord.ts` |
| **O3** | **Spelling (Lista's rule):** `Cb Db Fb Gb Ab` are shown `B C# E F# G#`, `Eb` as `D#`, `E# B# A#` as `F C Bb`; in Latin `Si Do# Mi Fa# Sol#`, `Re#`, `Fa Do Sib`. The black keys read `C# D# F# G# Bb`, transposing included. Only what is drawn: what is stored is never rewritten. | `chord.ts` `PREFERRED_SPELLING` |
| **O4** | Transposition by semitones in either notation; a chord that is not a chord (`N.C.`, `x2`) stays as written. | `chord.ts` `transpose()` |
| **O5** | A chord in parentheses `[(G)]` keeps them in every notation and transposes. A note at the end of a line (`aleluya {ci: bis}`) belongs to that line; on a line of its own `{ci: x2}` stays under the stanza. | `parser.ts`, `chord.ts` |
| **O6** | Syllable underline: where a chord's syllable ends. | `syllable.ts` |
| **O7** | The HTML of a song (`sections › lines › words › segments`, the classes `song-section--verse`, `line--first`, `line--chords`, `line--plain`, `line--note`, `w`, `w--tail`, `seg`, `ch`, `lyr`, `syl`, `line__note`). | `sheet.ts` |
| **O8** | **Verse numbers on screen and on paper:** a stanza is numbered `1.`, `2.`… in the margin instead of a "Verso N" label; a label that is not "Verso N" is still shown. | `sheet.css`, `sheet-print.css` |
| **O9** | **A stanza of only chords and notes** (an intro: `{ci: Intro}` and a line of chords) takes **no verse number**, and its chords have **no empty row of text under them**, on screen and on paper. The HTML is the same; this is CSS. | `sheet.css`, `sheet-print.css` |
| **O10** | **Printing:** with chords / lyrics only, the cascade normal → compact → two columns → several pages, Letter paper, the header (title, author, part, musical data), the key of the list. | `print/layout.ts`, `plan.ts`; the sheet on paper: `sheet-print.css`; the page around it is the host's |
| **O11** | **Copy:** selecting lyrics and copying puts each chord on a line above the words, over its syllable, and copies only what was selected; the verse label is copied even when a number is shown. | `copy-sheet.ts` (the text, and the listener for the copy event) |

Lista only, **by design** (not part of the contract): lists, sections and templates, sharing links, the player,
accounts, sync, offline, guests.

## 4. What proves what today

`web/test/fixtures/golden.json` is made by running the public site's PHP (`ChordPro`, `ChordSheet`, `Chord`,
`Syllable`, `PrintLayout`) and the transposition of `song.js` on a corpus of songs, labels, chords, words and print
cases (`npm run fixtures -- ../musicos-catolicos`; the corpus is `scripts/fixtures/corpus.ts`). Lista's
`golden.test.ts` checks the TypeScript against it.

Checked on 2026-12-02 with the public site at `main` (after its #42, #43 and #45): regenerating the fixtures
changed **nothing**, and all 2 800 tests of Lista pass. After its #48 only the transpositions changed (the spelling),
and Lista's own `transpose` gives the same 4 462 values with no exception.

Since 2026-12-03 the public site runs the same file in its own CI (`GoldenTest.php` for the PHP, `golden.test.js` for
`song.js`; the file ships in this package as `mc-chordpro/fixtures/golden.json`), so a drift on either side fails a test.
The admin does not carry a rule of its own: it bundles this package (`frontend/`), so what it does is the package's code.

| Rule | Proven by | Lista | Public site | Admin |
|---|---|---|---|---|
| O1 parsing | fixtures: 72 songs, labels | ✅ | ✅ identical, its CI | ✅ the package's parser |
| O2 chord names | fixtures: 97 chords | ✅ | ✅ identical, its CI | ✅ the package |
| O3 spelling | fixtures: the transpositions of `song.js` (4 462 values) | ✅ | ✅ (its #48), its CI | ✅ the preview shows it (`shownChord`) |
| O4 transposition | fixtures: 97 chords × 23 shifts | ✅ | ✅ identical, its CI | ✅ the "Tono" buttons |
| O5 parentheses, end note | fixtures | ✅ | ✅ (since #43), its CI | ✅ the package |
| O6 syllables | fixtures: 131 words | ✅ | ✅ identical, its CI | ✅ the package |
| O7 HTML | fixtures | ✅ | ✅ identical, its CI | ✅ the preview draws `sheetHtml` |
| O8 verse numbers | **no test** (CSS) | ✅ | ✅ on screen (#45) and on paper | ✅ the preview uses `sheet.css` |
| O9 chord-only stanza | **no test** (CSS; checked in Chromium by hand) | ✅ | ✅ (its #48) | ✅ `sheet.css` |
| O10 print cascade | fixtures: 346 cases | ✅ | ✅ identical, its CI | — it does not print |
| O10 print CSS | `sheet-print.css`: its shape is tested here; Lista's paper was checked pixel by pixel against what it printed before (80 pages, four layouts; by hand, not a test of the repo) | ✅ uses the file | ✅ its own copy, **compared rule by rule** (`print-sheet.test.js`) | — |
| O11 copy | `copy-sheet.ts` here; the cases are shared in `test/fixtures/copy.json` | ✅ uses the file | ✅ (#45, `song-copy.js`), tested against the shared cases | — |
| I1 capitalise | this package's tests | ✅ | — | ✅ on leaving the field and on saving |
| I2 Latin → English | fixtures for `english()`; importer tests | ✅ | ✅ in the parser's chords only | ✅ the package's parser |
| I3 paste conversion | this package's tests (`importer`) | ✅ | — | ✅ with "Deshacer" |
| I5 key into the text | this package's tests | ✅ | — | ✅ the "Tono" buttons |
| I7 editor tools | `format-bar.ts`, `insert.ts`, `letter-case.ts`: tests here; the bar is one file for both hosts | ✅ all, with the chord builder | — | ✅ the same bar ("Formato", "Insertar", the key); **no chord builder** |

The admin's glue (the field, the menus, the preview beside it) has unit tests for its pure parts and was checked in Chromium
with the real Bootstrap by hand; the repository holds no browser test of it yet.

## 5. What is different or unproven today

Differences to close (Lista's behaviour wins):

1. **The admin has no way to put a chord on a syllable by touch, and no chord builder** (I7): it writes the chords by
   typing them. Everything else of the editor is shared.
2. **The admin's browser behaviour is not tested in its repository** (only by hand, in Chromium).

(Closed on 2026-12-02: **O3**, spelling, and **O9**, the chord-only stanza, in the public site's #48; Lista's golden test no
longer carries an exception for the spelling. Closed on 2026-12-03: the admin reads, previews and edits a song with the
package, and the public site checks itself against the golden file in its CI.)

Not proven, so liable to drift without anyone noticing:

4. **CSS (O8, O9, O10).** The fixtures compare HTML, not how it looks. The print sheet is now one file whose copy on the site is
   compared rule by rule, but nothing draws the screen sheet or the paper in a browser as a test of any repository.
   Proposed: a small set of cases drawn in Chromium at two widths and on paper, compared by structure (numbers shown, rows
   visible), not by pixels.
5. **The input rules (I1 to I5)** are tested only in this package. Proposed: the package writes `entrada.json` (input →
   stored text, with the warnings said) from its own tests, and any other place that writes songs must pass it. The
   direction is the opposite of `golden.json` because here the package is the only implementation.
6. **Copy (O11)** was two tests that never met: the cases are now one file (`copy.json`) that this package and the site's `song-copy.js` both run. What the DOM listener selects is tested only here.

## 6. How a rule changes

1. The change is **proposed to the owner** and written here (ID, rule, and its row in §4) in the same PR.
2. It enters Lista with a case in the corpus (`scripts/fixtures/corpus.ts`) or in `entrada.json`.
3. It is carried to the public site and the admin in their own PRs, which link to the row here. The row says ❌
   until each one has a test that proves it.
4. `npm run fixtures -- ../musicos-catolicos` is run and **the diff is read**; a change nobody asked for is a bug.
5. A change that affects what the public site loads, stores or shows about a person is first a question about the
   policies (`musicos-catolicos`, `src/Templates/legal/`); none of the rules above does.
