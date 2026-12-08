/**
 * Moves the items at `picked` positions, together and in their current order, to where `target` is:
 * after it when moving forward, before it when moving back.
 */
export function moveItems<T>(items: readonly T[], picked: readonly number[], target: number): T[] {
  const set = new Set(picked);
  if (!set.size || set.has(target) || target < 0 || target >= items.length) return [...items];
  const moved = items.filter((_, i) => set.has(i));
  const rest = items.filter((_, i) => !set.has(i));
  const forward = target > Math.min(...picked);
  const at = rest.indexOf(items[target]!) + (forward ? 1 : 0);
  return [...rest.slice(0, at), ...moved, ...rest.slice(at)];
}
