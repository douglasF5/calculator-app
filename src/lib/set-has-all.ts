export function setHasAll<T>(set: Set<T>, ...input: T[]) {
  return input.every(element => set.has(element));
}