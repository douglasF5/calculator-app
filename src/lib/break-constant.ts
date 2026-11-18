import { createTaggedObject } from './tagged-object';

/** Tagged object used in custom for-each functions. */
export const breakConstant = Object.freeze(createTaggedObject('break'));
/** It represents the break tagged object used in custom for-each functions. */
export type BreakConstant = typeof breakConstant;