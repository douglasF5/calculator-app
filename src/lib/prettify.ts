// Source: https://www.youtube.com/watch?v=lraHlXpuhKs

/** Type helper that encourages the IDE to display resolved types. */
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};
