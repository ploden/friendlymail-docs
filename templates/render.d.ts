/** Template data: strings, booleans, numbers, nested objects and arrays. */
export type TemplateData = Record<string, unknown>;

/**
 * Render docs/templates/html/<name>.html (name without extension, e.g. "help" or "layouts/terminal")
 * with `data` layered over docs/templates/defaults.json. Values are HTML-escaped. Trailing whitespace is trimmed.
 */
export function renderTemplate(name: string, data?: TemplateData): string;

/**
 * Render docs/templates/text/<name>.txt (the plain-text part of a message) with `data` layered over
 * docs/templates/defaults.json. Values are not escaped. Trailing whitespace is trimmed.
 */
export function renderText(name: string, data?: TemplateData): string;

/** Escape text for use in HTML content or a double-quoted attribute. */
export function escapeHtml(value: string): string;

/** Absolute path of docs/templates/html. */
export const TEMPLATES_ROOT: string;

/** Absolute path of docs/templates/text. */
export const TEXT_TEMPLATES_ROOT: string;
