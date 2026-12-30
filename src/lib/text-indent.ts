import type { KeyboardEvent } from "react";

const INDENT = "  ";

/** Makes Tab insert two spaces in a code or Markdown field instead of moving focus. */
export function handleTabIndent(event: KeyboardEvent<HTMLTextAreaElement>, onChange: (value: string) => void) {
  if (event.key !== "Tab") return;
  event.preventDefault();
  const field = event.currentTarget;
  const { selectionStart, selectionEnd, value } = field;
  const cursor = selectionStart + INDENT.length;
  onChange(value.slice(0, selectionStart) + INDENT + value.slice(selectionEnd));
  requestAnimationFrame(() => field.setSelectionRange(cursor, cursor));
}
