// Splits a line into plain and highlighted parts, always taking the earliest flag next.
// A loop rather than recursion, so a long line with many matches cannot overflow the stack.
export function splitByFlags(line, flags) {
  const pending = [...new Set(flags)]
    .filter(Boolean)
    .map((flag) => ({ flag, at: line.indexOf(flag) }));
  const parts = [];
  let position = 0;

  for (;;) {
    let next = null;
    for (const item of pending) {
      // Search again only once the previous hit is behind us.
      if (item.at !== -1 && item.at < position) item.at = line.indexOf(item.flag, position);
      if (item.at === -1) continue;
      const earlier = !next || item.at < next.at;
      const longer = next && item.at === next.at && item.flag.length > next.flag.length;
      if (earlier || longer) next = item;
    }
    if (!next) break;
    if (next.at > position) parts.push({ text: line.slice(position, next.at), hit: false });
    parts.push({ text: next.flag, hit: true });
    position = next.at + next.flag.length;
  }

  if (position < line.length) parts.push({ text: line.slice(position), hit: false });
  return parts;
}
