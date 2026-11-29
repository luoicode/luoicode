// Keep ambient bubbles compact; the hover card and profile retain the full task.
export function speechPreview(message: string): string[] {
  let remaining = message.replace(/\s+/g, " ").trim();
  const lines: string[] = [];
  while (remaining && lines.length < 2) {
    if (remaining.length <= 28) {
      lines.push(remaining);
      remaining = "";
      break;
    }
    const space = remaining.lastIndexOf(" ", 28);
    const end = space > 0 ? space : 28;
    lines.push(remaining.slice(0, end));
    remaining = remaining.slice(end).trimStart();
  }
  if (remaining) lines[1] = `${lines[1].slice(0, 27).trimEnd()}…`;
  return lines;
}
