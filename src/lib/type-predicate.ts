/** It represents a type predicate function. */
export type TypePredicate<T> = (input: unknown) => input is T;

/** Extracts the type being validated by a type predicate. */
export type TypePredicateTarget<P> = P extends (input: unknown) => input is infer T
  ? T
  : never;

/** It represents a type predicate function that takes in one or more type predicates as parameters. */
export type CompositeTypePredicate<T, P extends readonly TypePredicate<unknown>[]> = (input: unknown, ...predicates: P) => input is T;

/** It binds a list of type predicates to a composite predicate and returns a new predicate function. It can be used standalone or inside composite predicates. Due to TypeScript limitations, it's not recommended to nest function calls or use thunk functions without the special `input is T` annotation. Whenever you need to describe nested data structures, simply wrap them in a thunk function. */
export function bindPredicates<T, P extends readonly TypePredicate<unknown>[]>(compositePredicate: CompositeTypePredicate<T, P>, ...predicates: P): TypePredicate<T> {
  return (input: unknown): input is T => compositePredicate(input, ...predicates);
}