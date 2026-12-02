export function isConnectedGroup(ids: number[]): boolean {
  if (ids.length === 0) return false;
  const unique = new Set(ids);
  if (unique.size !== ids.length) return false;
  for (const id of unique) {
    if (!Number.isInteger(id) || id < 1 || id > 20) return false;
  }
  const seen = new Set<number>();
  const queue = [unique.values().next().value as number];
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const row = Math.floor((id - 1) / 5);
    const col = (id - 1) % 5;
    const neighbors = [id - 5, id + 5, col > 0 ? id - 1 : -1, col < 4 ? id + 1 : -1]
      .filter((n) => n >= 1 && n <= 20 && unique.has(n));
    queue.push(...neighbors);
  }
  return seen.size === unique.size;
}

export function mesasRows() {
  return [1, 2, 3, 4].map((row) => Array.from({ length: 5 }, (_, i) => (row - 1) * 5 + i + 1));
}
