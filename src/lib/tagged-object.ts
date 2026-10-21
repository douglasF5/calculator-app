import { isObject } from './is-object';

/** It represents a tagged object, which is a regular object with a `__tag` propety that can be used for for identification or type discrimination. */
export type TaggedObject<Tag extends string, Value extends object = {}> = { __tag: Tag; } & Value;
export const tagProperty = '__tag';

/** It represents a tagged object with mostly unknown shape. */
type GenericTaggedObject = TaggedObject<string, Record<PropertyKey, unknown>>;

/** Simple way to extract the primitive type out of a tagged object type. */
export type UntaggedObject<V> = V extends TaggedObject<string, infer Value> ? Omit<Value, typeof tagProperty> : never;

/** It creates an object with only the tag property. */
export function createTaggedObject<Tag extends string>(tag: Tag): TaggedObject<Tag> {
  return { [tagProperty]: tag };
}

/** Wrap a value in a tagged object. */
export function wrapInTaggedObject<Tag extends string, Value>(tag: Tag, input: Value): TaggedObject<Tag, { content: Value; }> {
  return {
    [tagProperty]: tag,
    content: input
  };
}

/** Checks if an object is a valid tagged object. */
export function isTaggedObject(input: unknown): input is GenericTaggedObject {
  return isObject(input)
    && Object.hasOwn(input, tagProperty)
    && typeof (input as GenericTaggedObject)?.[tagProperty] === 'string';
}
