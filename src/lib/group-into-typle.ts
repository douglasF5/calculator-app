import { isNullish } from './is-nullish';

type GroupTuple<I, K extends string> = [groupName: K, I[]];

/** Groups the elements of an array according to the string values returned by a provided callback function and returns a tuple with two elements: the group's name and an array containing the grouped elements. */
export function groupIntoTuples<I, K extends string = string>(
  array: I[],
  getGroup: (input: I, index: number) => K
): GroupTuple<I, K>[] {
  // use map to access group more easily in the array
  const $groupsMap: Map<K, number> = new Map();
  const $groupedInTuples: GroupTuple<I, K>[] = [];

  array.forEach((element, index) => {
    // - get group name
    const groupName = getGroup(element, index);
    // == group name is in the map – push value onto the array
    if ($groupsMap.has(groupName)) {
      const mbIndex = $groupsMap.get(groupName);
      // == index is not valid for some reason
      if (isNullish(mbIndex)) return;
      // == index was found
      const [, mbList] = $groupedInTuples[mbIndex];
      mbList?.push(element);
      return;
    }
    // == group name is not in the map – add it
    // - add index to map
    $groupsMap.set(groupName, $groupedInTuples.length);
    // - add group tuple to array
    $groupedInTuples.push([groupName, [element]]);
  });

  return $groupedInTuples;
}

/** Flat arrays of group tuples. */
export function flatGroupTuples<I, K extends string>(input: GroupTuple<I, K>[]) {
  const $result: I[] = [];
  input.forEach(([, entries]) => void $result.push(...entries));
  return $result;
}