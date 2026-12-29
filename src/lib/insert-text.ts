export function insertAtCursor(
  value: string,
  insert: string,
  start: number | null | undefined,
  end: number | null | undefined,
): { next: string; caret: number } {
  const from = start ?? value.length;
  const to = end ?? value.length;
  const next = `${value.slice(0, from)}${insert}${value.slice(to)}`;
  return { next, caret: from + insert.length };
}
