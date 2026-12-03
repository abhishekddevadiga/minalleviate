import { fromCms } from "@/lib/cms";
import { assertAdSafe } from "./adSafe";

/**
 * fromCms for an ad page: the Sanity version laid over the record, then held
 * to the same flagged-word check the local records pass (./adSafe.ts). Only
 * an edited record is checked again; the local one already was.
 */
export function checkedCms<T>(cms: object, key: string, local: T): T {
  const merged = fromCms(cms, key, local);
  return merged === local ? local : assertAdSafe(key, merged);
}
