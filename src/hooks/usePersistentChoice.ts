import { useCallback, useState } from "react";
import { readString, writeString } from "../lib/storage";

/** Estado que solo admite un conjunto de valores y se recuerda entre visitas. */
export function usePersistentChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  getFallback: () => T,
) {
  const [value, setValue] = useState<T>(() => readString(key, allowed) ?? getFallback());

  const update = useCallback(
    (next: T) => {
      setValue(next);
      writeString(key, next);
    },
    [key],
  );

  return [value, update] as const;
}
