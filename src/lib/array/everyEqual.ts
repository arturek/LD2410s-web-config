import { LEDataView } from "./leDataView";

type TypedArray =
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array
  | Float32Array
  | Float64Array;

export const everyEqual = (
  a: number[] | TypedArray | LEDataView,
  b: number[] | TypedArray | LEDataView
): boolean => {
  if (a.length !== b.length) {
    return false;
  }

  for(let i = 0; i < length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }

  return true;
};

/**
 * Defines the possible outcomes of checking the prefix relationship between two arrays.
 */
export enum PrefixRelationship {
  PrefixFound = "PrefixFound",         // targetArray starts with prefixArray
  PartialPrefix = "PartialPrefix",   // prefixArray is a prefix of targetArray, but targetArray is shorter than prefixArray
  NotAPrefix = "NotAPrefix",         // prefixArray is not a prefix of targetArray
}

/**
 * Checks the prefix relationship between two arrays.
 *
 * @param prefixArray The potential prefix array.
 * @param targetArray The array to check against.
 * @returns A value from the PrefixRelationship enum indicating the relationship.
 */
export function checkPrefixRelationship<T>(prefixArray: number[] | TypedArray | LEDataView, targetArray: number[] | TypedArray | LEDataView): PrefixRelationship {
  if (prefixArray.length === 0 || targetArray.length === 0) {
    return PrefixRelationship.NotAPrefix;
  }

  if (prefixArray[0] !== targetArray[0]) {
    return PrefixRelationship.NotAPrefix;
  }

  for (let i = 1; i < prefixArray.length; i++) {
    if (i >= targetArray.length) {
      return PrefixRelationship.PartialPrefix;
    }
    if (prefixArray[i] !== targetArray[i]) {
      return PrefixRelationship.NotAPrefix;
    }
  }

  return PrefixRelationship.PrefixFound;
}

