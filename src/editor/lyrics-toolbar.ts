import { CASE_CHOICES, INSERT_CHOICES, type InsertChoice } from '../chordpro/format-bar.ts';
import type { InsertKind } from '../chordpro/insert.ts';
import type { CaseMode } from '../chordpro/letter-case.ts';

/**
 * The bar of the lyrics box, in the editor of a song: the key (− key +) and two menus, "Formato" and "Insertar". Lista and the
 * admin draw this same bar (with `css/lyrics-toolbar.css`), so the editor looks and works the same in both. The entries and the
 * edits are `format-bar.ts`'s; this draws them and tells the host what was chosen. It never touches the text area: the host
 * puts the bar and the text area in one `.composer` and does what the bar asks.
 */
export interface LyricsToolbarOptions {
    /** "Formato": the words in this case */
    onCase: (mode: CaseMode) => void;
    /** "Insertar": write this at the cursor, or around what is selected */
    onInsert: (kind: InsertKind) => void;
    /** "− / +": move every chord this many semitones */
    onTone: (by: -1 | 1) => void;
    /** Whether lyrics are selected now: the menu of "Insertar" says what it will do with them */
    hasSelection: () => boolean;
}

export interface LyricsToolbar {
    /** Goes flush on top of the box of the lyrics, inside one wrapper (`.composer`) with it */
    element: HTMLElement;
    /** The key of the text as it is shown (`null`: the text has no chord, so there is nothing to move) */
    setKey: (key: string | null) => void;
    dispose: () => void;
}

type Child = Node | string;

/** Text always goes in as text, never as HTML */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string | boolean> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
        if (value !== false) {
            element.setAttribute(name, value === true ? '' : value);
        }
    }
    element.append(...children);

    return element;
}

/** The − and + of the key, drawn as a stroke so no font decides how they look */
function stroke(path: string): SVGSVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [name, value] of Object.entries({
        width: '20', height: '20', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor',
        'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    })) {
        svg.setAttribute(name, value);
    }
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    shape.setAttribute('d', path);
    svg.append(shape);

    return svg;
}

/** How each item of "Insertar" will look in the song */
function sampleOf(choice: InsertChoice): HTMLElement {
    switch (choice.kind) {
        case 'section':
            return h('span', { class: 'song-section__label' }, choice.name);
        case 'note':
            return h('span', { class: 'lyrics-menu__note' }, choice.name);
        case 'chorus':
            return h('span', { class: 'lyrics-menu__chorus' }, choice.name);
        default:
            return h('span', { class: 'lyrics-menu__chip' }, choice.name);
    }
}

interface Menu {
    wrap: HTMLElement;
    close: () => void;
}

export function createLyricsToolbar(options: LyricsToolbarOptions): LyricsToolbar {
    const menus: Menu[] = [];
    const closeAll = (): void => {
        for (const menu of menus) {
            menu.close();
        }
    };

    /**
     * A button that opens a list. One is open at a time; a choice, a touch outside or Escape closes it. The list is drawn
     * by `draw` each time it opens, so it can speak of the selection that is there then.
     */
    const createMenu = (label: string, align: 'left' | 'right', draw: (popup: HTMLElement) => void): Menu => {
        const button = h('button', { type: 'button', class: 'lyrics-toolbar__menu', 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, label, h('i', { 'aria-hidden': 'true' }));
        const popup = h('div', { class: 'lyrics-menu', role: 'menu', 'aria-label': label, 'data-align': align, hidden: true });
        const close = (): void => {
            popup.hidden = true;
            button.setAttribute('aria-expanded', 'false');
        };
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const opening = popup.hidden;
            closeAll();
            if (opening) {
                popup.replaceChildren();
                draw(popup);
                popup.hidden = false;
                button.setAttribute('aria-expanded', 'true');
            }
        });
        popup.addEventListener('click', (event) => {
            event.stopPropagation();
            if ((event.target as HTMLElement).closest('button') !== null) {
                closeAll();
            }
        });
        const menu: Menu = { wrap: h('div', { class: 'lyrics-toolbar__wrap' }, button, popup), close };
        menus.push(menu);

        return menu;
    };

    const caseItem = (choice: (typeof CASE_CHOICES)[number]): HTMLElement => {
        const item = h('button', { type: 'button', role: 'menuitem', class: 'lyrics-menu__item' }, h('span', {}, choice.name), h('span', { class: 'lyrics-menu__example' }, choice.example));
        item.addEventListener('click', () => options.onCase(choice.mode));

        return item;
    };
    const format = createMenu('Formato', 'left', (popup) => {
        popup.append(h('h4', {}, 'Solo las palabras, no los acordes'), ...CASE_CHOICES.map(caseItem));
    });

    const insertItem = (choice: InsertChoice, selected: boolean): HTMLElement => {
        const button = h('button', { type: 'button', role: 'menuitem', class: 'lyrics-menu__item' },
            h('span', { class: 'lyrics-menu__what' }, sampleOf(choice), h('small', {}, selected && choice.selectedHint !== undefined ? choice.selectedHint : choice.hint)),
            h('code', {}, choice.code));
        button.addEventListener('click', () => options.onInsert(choice.kind));

        return button;
    };
    const insert = createMenu('Insertar', 'right', (popup) => {
        const selected = options.hasSelection();
        popup.append(
            h('h4', {}, selected ? 'Con el texto seleccionado' : 'En la letra, donde está el cursor'),
            ...INSERT_CHOICES.filter((choice) => choice.group === 'lyrics').map((choice) => insertItem(choice, selected)),
            h('hr', {}),
            h('h4', {}, 'Arriba de la letra'),
            ...INSERT_CHOICES.filter((choice) => choice.group === 'above').map((choice) => insertItem(choice, selected)),
        );
    });

    // The key, always in sight: − key +
    const down = h('button', { type: 'button', 'aria-label': 'Bajar el tono un semitono' }, stroke('M5 12h14'));
    const up = h('button', { type: 'button', 'aria-label': 'Subir el tono un semitono' }, stroke('M12 5v14M5 12h14'));
    const key = h('span', { class: 'lyrics-toolbar__key', 'aria-live': 'polite' });
    down.addEventListener('click', () => options.onTone(-1));
    up.addEventListener('click', () => options.onTone(1));
    const tone = h('div', { class: 'lyrics-toolbar__tone', role: 'group', 'aria-label': 'Tono' }, down, key, up);
    const setKey = (value: string | null): void => {
        key.textContent = value === null ? '—' : value;
        // A text with no chord has nothing to move
        down.disabled = value === null;
        up.disabled = value === null;
    };
    setKey(null);

    // A touch anywhere else, or Escape, puts the open list away
    const away = (): void => closeAll();
    const escape = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
            closeAll();
        }
    };
    document.addEventListener('click', away);
    document.addEventListener('keydown', escape);

    const element = h('div', { class: 'lyrics-toolbar', role: 'toolbar', 'aria-label': 'Herramientas de la letra' },
        tone, h('span', { class: 'lyrics-toolbar__sep', 'aria-hidden': 'true' }), format.wrap, insert.wrap);

    return {
        element,
        setKey,
        dispose: () => {
            document.removeEventListener('click', away);
            document.removeEventListener('keydown', escape);
        },
    };
}
