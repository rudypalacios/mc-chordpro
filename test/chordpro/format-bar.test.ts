import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyCase, applyInsert, CASE_CHOICES, INSERT_CHOICES } from '../../src/chordpro/format-bar.ts';
import { insertItem } from '../../src/chordpro/insert.ts';

describe('the menus', () => {
    it('offer every case and every kind of insertion exactly once', () => {
        assert.deepEqual(CASE_CHOICES.map((choice) => choice.mode), ['lower', 'upper', 'sentence']);
        assert.deepEqual(INSERT_CHOICES.map((choice) => choice.kind), ['section', 'note', 'chorus', 'capo', 'tempo', 'time']);
    });

    it('say what they write: the code of each is what insertItem writes at an empty cursor', () => {
        for (const choice of INSERT_CHOICES) {
            const written = insertItem('', 0, 0, choice.kind).text;
            assert.ok(written.includes(choice.code.replace(' }', '').replace('}', '')), `${choice.kind}: ${written}`);
        }
    });

    it('put the lyrics items first and the data of the song after them', () => {
        assert.deepEqual(INSERT_CHOICES.map((choice) => choice.group), ['lyrics', 'lyrics', 'lyrics', 'above', 'above', 'above']);
    });
});

describe('applyCase', () => {
    it('changes all the words when nothing is selected, keeping the cursor and the chords', () => {
        const result = applyCase({ value: '[Am]HOLA MUNDO', from: 3, to: 3 }, 'lower');
        assert.deepEqual(result, { value: '[Am]hola mundo', from: 3, to: 3, selected: false, said: 'Letra en minúsculas' });
    });

    it('changes only the selected lines, and says so', () => {
        const result = applyCase({ value: 'uno\ndos\ntres', from: 4, to: 7 }, 'upper');
        assert.deepEqual(result, { value: 'uno\nDOS\ntres', from: 4, to: 7, selected: true, said: 'Letra en MAYÚSCULAS en las líneas seleccionadas' });
    });

    it('is null when nothing changes, so there is nothing to undo', () => {
        assert.equal(applyCase({ value: 'hola', from: 0, to: 0 }, 'lower'), null);
    });
});

describe('applyInsert', () => {
    it('is insertItem on the field', () => {
        const field = { value: 'Hola', from: 0, to: 4 };
        const edit = insertItem(field.value, field.from, field.to, 'chorus');
        assert.deepEqual(applyInsert(field, 'chorus'), { value: edit.text, from: edit.from, to: edit.to });
    });
});
