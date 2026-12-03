type Child = Node | string;

/** Tiny element builder of the editor's pieces: text always goes in as text, never as HTML */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string | boolean> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
        if (value !== false) {
            element.setAttribute(name, value === true ? '' : value);
        }
    }
    element.append(...children);

    return element;
}

/** The strokes the editor draws (−, +, ‹, ›, ✕): drawn, not typed, so no font decides how they look */
const STROKES = {
    minus: 'M5 12h14',
    plus: 'M12 5v14M5 12h14',
    'chevron-left': 'M15 6l-6 6 6 6',
    'chevron-right': 'M9 6l6 6-6 6',
    x: 'M6 6l12 12M18 6L6 18',
} as const;

export type StrokeName = keyof typeof STROKES;

export function stroke(name: StrokeName, size = 20): SVGSVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({
        width: String(size), height: String(size), viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false', class: 'icon', fill: 'none',
        stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    })) {
        svg.setAttribute(key, value);
    }
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    shape.setAttribute('d', STROKES[name]);
    svg.append(shape);

    return svg;
}
