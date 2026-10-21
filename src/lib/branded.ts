/** Creates a new branded type. It only applies at the type level. */
export type Branded<T, B extends string> = T & { brand: B; };

/** Simple way to extract the primitive type out of a branded type. */
export type Unbranded<T, P> = T extends Branded<P, string> ? P : never;

/** Optionally applies a brand to a type. */
export type OptionalBrand<T, B extends string | void = void> = B extends string ? Branded<T, B> : T;