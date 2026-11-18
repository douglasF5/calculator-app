/** Groups the elements of an array according to the string values returned by a provided callback function. */
export function groupBy<I, K extends string = string>(
  array: I[],
  getGroup: (input: I, index: number) => K
): Record<K, I[]> {
  return array.reduce((draft, currentItem, index) => {
    const groupName = getGroup(currentItem, index);

    if (Object.hasOwn(draft, groupName)) {
      draft[groupName].push(currentItem);
    } else {
      draft[groupName] = [currentItem];
    }

    return draft;
  }, {} as Record<K, I[]>);
}