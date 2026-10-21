import { createEnumObject, type EnumObject } from './enum-object';

export function enumObjectFrom<T extends object>(referenceObject: T): EnumObject<Extract<keyof T, string>[]> {
  return createEnumObject(Object.keys(referenceObject));
}