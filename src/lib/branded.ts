// Define a unique symbol that will never exist at runtime to be used as a brand property
declare const brandSymbol: unique symbol;

/** Creates a new branded type. It only applies at the type level. */
export type Branded<T, B extends string> = T & { readonly [brandSymbol]: B; };

/** Creates a branded type, but it also retains the raw type in case unbranding is needed. */
export type BrandLookup<T, B extends string> = {
  readonly brand: Branded<T, B>;
  readonly raw: T;
};