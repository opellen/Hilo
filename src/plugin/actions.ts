import type { Editor, EditorPosition } from 'obsidian';
import { TOKEN_PREFIX_RE, wrapHighlight } from '../parser/tokens';

// Slug is capturing-optional; content is always group 2. Matches both
// our token form =={slug}content== and Obsidian-native ==content==.
const ANY_HIGHLIGHT_RE = /==(?:\{([a-z0-9][a-z0-9-]*)\})?([^=\n]+(?:=[^=\n]+)*?)==/g;
// Highlightr-style HTML mark — supports migration of legacy notes.
const MARK_RE = /<mark\b[^>]*>([^<]*?)<\/mark>/gi;
// Unified pattern for selection edits — content lives in group 1 (== form) or group 2 (mark form).
const STRIP_RE = /==(?:\{[a-z0-9][a-z0-9-]*\})?([^=\n]+(?:=[^=\n]+)*?)==|<mark\b[^>]*>([^<]*?)<\/mark>/gi;

export interface ActiveHighlight {
	line: number;
	start: number;
	end: number;
	color: string | null; // null = native ==content== without a slug token
	content: string;
}

export function findHighlightAt(editor: Editor, line: number, ch: number): ActiveHighlight | null {
	const text = editor.getLine(line);
	ANY_HIGHLIGHT_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = ANY_HIGHLIGHT_RE.exec(text)) !== null) {
		const start = m.index;
		const end = start + m[0].length;
		if (ch >= start && ch <= end) {
			return { line, start, end, color: m[1] ?? null, content: m[2] };
		}
	}
	MARK_RE.lastIndex = 0;
	while ((m = MARK_RE.exec(text)) !== null) {
		const start = m.index;
		const end = start + m[0].length;
		if (ch >= start && ch <= end) {
			return { line, start, end, color: null, content: m[1] };
		}
	}
	return null;
}

// Hilo and Live Preview recognize individual lines. Keep blank lines,
// indentation and trailing spaces (Markdown hard breaks) outside the markers.
function colorLine(text: string, color: string): string {
	const content = text.trim();
	if (!content) return text;
	const start = text.indexOf(content);
	return text.slice(0, start) + wrapHighlight(color, content) + text.slice(start + content.length);
}

// Inspect the full line because Live Preview can hide delimiters outside
// the selection. Only extend the edit to rebuild a partially selected wrapper.
function editLine(line: string, from: number, to: number, color?: string) {
	let start = from;
	let end = to;
	let prefix = '';
	let suffix = '';
	let selected = '';
	let pos = from;
	for (const match of line.matchAll(STRIP_RE)) {
		const left = match.index!;
		const right = left + match[0].length;
		if (left >= to) break;
		if (right <= from) continue;

		const content = match[1] ?? match[2];
		const contentEnd = right - (match[1] === undefined ? '</mark>'.length : 2);
		const contentStart = contentEnd - content.length;
		const open = line.slice(left, contentStart);
		const close = line.slice(contentEnd, right);
		selected += line.slice(pos, left);
		selected += line.slice(Math.max(from, contentStart), Math.min(to, contentEnd));
		pos = right;

		// Move spaces at a split outside the markers without changing their count.
		if (left < from) {
			start = left;
			const before = line.slice(contentStart, Math.min(from, contentEnd));
			const kept = before.trimEnd();
			prefix = (kept ? open + kept + close : '') + before.slice(kept.length);
		}
		if (right > to) {
			end = right;
			const after = line.slice(Math.max(to, contentStart), contentEnd);
			const kept = after.trimStart();
			suffix = after.slice(0, after.length - kept.length) + (kept ? open + kept + close : '');
		}
	}
	selected += line.slice(pos, to);
	if (!selected) return { start: from, end: to, text: line.slice(from, to) };
	const text = prefix + (color ? colorLine(selected, color) : selected) + suffix;
	return { start, end, text };
}

interface SelectionEdit {
	from: EditorPosition;
	to: EditorPosition;
	text: string;
}

// Earlier versions wrapped a multi-line selection once. Recover only a
// complete pair with no intervening ==, including when its markers are hidden.
function legacyEdit(lines: string[], from: EditorPosition, to: EditorPosition, color?: string): SelectionEdit | null {
	const first = lines[0];
	const last = lines[lines.length - 1];
	const open = first.lastIndexOf('==');
	const close = last.indexOf('==');
	if (open < 0 || close < 0 || close !== last.lastIndexOf('==')) return null;
	const token = TOKEN_PREFIX_RE.exec(first.slice(open + 2));
	if (!token || from.ch < open || from.ch > open + 2 + token[0].length) return null;
	if (to.ch < close || to.ch > close + 2 || lines.slice(1, -1).some(line => line.includes('=='))) return null;

	lines[0] = first.slice(open + 2 + token[0].length);
	lines[lines.length - 1] = last.slice(0, close);
	return {
		from: { line: from.line, ch: open },
		to: { line: to.line, ch: close + 2 },
		text: (color ? lines.map(line => colorLine(line, color)) : lines).join('\n'),
	};
}

/** One range replacement for the entire selection, in either direction. */
function selectionEdit(editor: Editor, color?: string): SelectionEdit | null {
	const ranges = editor.listSelections();
	if (ranges.length !== 1 || !editor.somethingSelected()) return null;
	const { anchor, head } = ranges[0];
	const forward = anchor.line < head.line || (anchor.line === head.line && anchor.ch < head.ch);
	const [from, to] = forward ? [anchor, head] : [head, anchor];
	const lines: string[] = [];
	for (let i = from.line; i <= to.line; i++) lines.push(editor.getLine(i));
	if (lines.length > 1) {
		const legacy = legacyEdit(lines, from, to, color);
		if (legacy) return legacy;
	}

	let changed = false;
	const edits = lines.map((line, i) => {
		const start = i === 0 ? from.ch : 0;
		const end = i === lines.length - 1 ? to.ch : line.length;
		const edit = editLine(line, start, end, color);
		if (edit.text !== line.slice(edit.start, edit.end)) changed = true;
		return edit;
	});
	if (!changed) return null;
	return {
		from: { line: from.line, ch: edits[0].start },
		to: { line: to.line, ch: edits[edits.length - 1].end },
		text: edits.map(edit => edit.text).join('\n'),
	};
}

export function wrapWithColor(editor: Editor, color: string): void {
	const edit = selectionEdit(editor, color);
	if (edit) editor.replaceRange(edit.text, edit.from, edit.to);
}

export function changeColor(editor: Editor, h: ActiveHighlight, newColor: string): void {
	// Replace the entire highlight region with our token form — works for token, native, and <mark>.
	editor.replaceRange(
		wrapHighlight(newColor, h.content),
		{ line: h.line, ch: h.start },
		{ line: h.line, ch: h.end },
	);
}

export function unhighlight(editor: Editor, h: ActiveHighlight): void {
	editor.replaceRange(
		h.content,
		{ line: h.line, ch: h.start },
		{ line: h.line, ch: h.end },
	);
}

/** Unified backtick-context decision. The line's backticks are paired off (0-1, 2-3, …);
 *  any pair that overlaps the selection causes us to "absorb" — expand the wrap range to
 *  the union of the selection and every overlapping pair. wrapFlow then strips backticks
 *  from that region and wraps only the selection. */
export type BacktickContext =
	| { kind: 'outside' }
	| { kind: 'absorb'; absorbStart: number; absorbEnd: number };

export function detectBacktickContext(
	lineText: string,
	startCh: number,
	endCh: number,
): BacktickContext {
	const ticks: number[] = [];
	for (let i = 0; i < lineText.length; i++) {
		if (lineText[i] === '`') ticks.push(i);
	}
	let absorbStart = startCh;
	let absorbEnd = endCh;
	let absorbed = false;
	// Walk pairs (0,1), (2,3), … — an odd trailing tick (no partner) is ignored, matching
	// CommonMark's "unpaired backtick is literal" rule.
	for (let i = 0; i + 1 < ticks.length; i += 2) {
		const pairStart = ticks[i];
		const pairEnd = ticks[i + 1] + 1; // exclusive
		if (pairStart < endCh && pairEnd > startCh) {
			if (pairStart < absorbStart) absorbStart = pairStart;
			if (pairEnd > absorbEnd) absorbEnd = pairEnd;
			absorbed = true;
		}
	}
	return absorbed ? { kind: 'absorb', absorbStart, absorbEnd } : { kind: 'outside' };
}

/** Decision encoded as a discriminated union: what should a color command do given the
 *  current editor state? `wrap` if there's a selection, `change` if the cursor sits inside
 *  an existing highlight, `none` otherwise (command should be unavailable). */
export type ColorCommandAction =
	| { kind: 'wrap' }
	| { kind: 'change'; highlight: ActiveHighlight }
	| { kind: 'none' };

export function resolveColorCommandAction(editor: Editor): ColorCommandAction {
	if (editor.somethingSelected()) return { kind: 'wrap' };
	const cursor = editor.getCursor('head');
	const active = findHighlightAt(editor, cursor.line, cursor.ch);
	if (active) return { kind: 'change', highlight: active };
	return { kind: 'none' };
}

/** Shared by the command palette and user-assigned hotkeys. */
export function handleUnhighlightCommand(checking: boolean, editor: Editor): boolean {
	if (editor.somethingSelected()) {
		const edit = selectionEdit(editor);
		if (!edit) return false;
		if (!checking) editor.replaceRange(edit.text, edit.from, edit.to);
		return true;
	}
	const cursor = editor.getCursor('head');
	const active = findHighlightAt(editor, cursor.line, cursor.ch);
	if (!active) return false;
	if (!checking) unhighlight(editor, active);
	return true;
}

export function selectionContainsHighlight(editor: Editor): boolean {
	return selectionEdit(editor) !== null;
}

export function unhighlightSelection(editor: Editor): void {
	const edit = selectionEdit(editor);
	if (edit) editor.replaceRange(edit.text, edit.from, edit.to);
}
