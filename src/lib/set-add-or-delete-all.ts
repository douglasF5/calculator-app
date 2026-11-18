function addOrDelete$<T>($set: Set<T>, input: T) {
  if ($set.has(input)) {
    return $set.delete(input);
  }
  $set.add(input);
  return $set;
}

export function addOrDeleteAll$<T>($set: Set<T>, ...input: T[]) {
  input.forEach(element => addOrDelete$($set, element));
  return $set;
}