import { insertItem, type Edit, type InsertKind } from './insert.ts';
import { changeCaseInRange, type CaseMode } from './letter-case.ts';

/**
 * What the editor's format bar offers ("Formato" and "Insertar") and what each choice does to a text field, so every
 * host (Lista, the admin) shows the same menu and does the same edit. Only data and pure functions: drawing the menu and
 * reading the field's selection are the host's job.
 */

/** An entry of "Formato": the words in one case */
export interface CaseChoice {
    mode: CaseMode;
    /** What the menu says */
    name: string;
    /** How it looks, in two letters */
    example: string;
    /** What is told after it is applied (the selected lines are named by `casedLines`) */
    said: string;
}

export const CASE_CHOICES: readonly CaseChoice[] = [
    { mode: 'lower', name: 'minúsculas', example: 'aa', said: 'Letra en minúsculas' },
    { mode: 'upper', name: 'MAYÚSCULAS', example: 'AA', said: 'Letra en MAYÚSCULAS' },
    { mode: 'sentence', name: 'Tipo oración', example: 'Aa', said: 'Letra en tipo oración' },
];

/** An entry of "Insertar": what it does at the cursor and, for those that work on lines, with a selection */
export interface InsertChoice {
    kind: InsertKind;
    /** The short name shown as its sample */
    name: string;
    hint: string;
    selectedHint?: string;
    /** The text it writes, for whoever wants to learn it */
    code: string;
    /** Where it goes: in the lyrics at the cursor, or above them (the song's data) */
    group: 'lyrics' | 'above';
}

export const INSERT_CHOICES: readonly InsertChoice[] = [
    { kind: 'section', name: 'Sección', hint: 'Una etiqueta: Coro, Verso 2…', selectedHint: 'Las líneas seleccionadas pasan a ser la etiqueta', code: '{c: }', group: 'lyrics' },
    { kind: 'note', name: 'Indicación', hint: 'Una nota en cursiva: Intro, x2…', selectedHint: 'Las líneas seleccionadas pasan a ser la nota', code: '{ci: }', group: 'lyrics' },
    { kind: 'chorus', name: 'Coro', hint: 'Un coro con raya de color', selectedHint: 'Rodea las líneas seleccionadas', code: '{soc}', group: 'lyrics' },
    { kind: 'capo', name: 'Capo', hint: 'Traste donde va la cejilla', code: '{capo: }', group: 'above' },
    { kind: 'tempo', name: 'Tempo', hint: 'Pulsos por minuto', code: '{tempo: }', group: 'above' },
    { kind: 'time', name: 'Compás', hint: 'Por ejemplo 4/4 o 3/4', code: '{time: }', group: 'above' },
];

/** What a text field holds: its text and its selection (a cursor when `from` and `to` are equal) */
export interface FieldState {
    value: string;
    from: number;
    to: number;
}

export interface CaseResult extends FieldState {
    /** The selected lines were changed (and not all of the text) */
    selected: boolean;
    /** What to tell the person */
    said: string;
}

/**
 * "Formato": the words of the selected lines, or of all the text when nothing is selected. `null` when nothing changes
 * (so the host shows no offer to undo). With no selection the cursor stays where it was.
 */
export function applyCase(field: FieldState, mode: CaseMode): CaseResult | null {
    const selected = field.from !== field.to;
    const result = changeCaseInRange(field.value, selected ? field.from : 0, selected ? field.to : field.value.length, mode);
    if (result.text === field.value) {
        return null;
    }
    const choice = CASE_CHOICES.find((candidate) => candidate.mode === mode);
    const said = `${choice?.said ?? ''}${selected ? ' en las líneas seleccionadas' : ''}`;

    return selected
        ? { value: result.text, from: result.from, to: result.to, selected, said }
        : { value: result.text, from: field.from, to: field.to, selected, said };
}

/** "Insertar": writes the choice at the cursor, or around the selected lines (`insert.ts`) */
export function applyInsert(field: FieldState, kind: InsertKind): FieldState {
    const edit: Edit = insertItem(field.value, field.from, field.to, kind);

    return { value: edit.text, from: edit.from, to: edit.to };
}
