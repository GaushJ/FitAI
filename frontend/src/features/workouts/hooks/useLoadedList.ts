"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/errors";

/**
 * Loads a list on mount with loading and error state, and exposes `refresh`.
 * `load` must be referentially stable (e.g. a repository method).
 */
export function useLoadedList<T>(load: () => Promise<T[]>, errorMessage: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(
    () =>
      load()
        .then(
          (loaded) => {
            setItems(loaded);
            setError(null);
          },
          (err: unknown) => setError(getErrorMessage(err, errorMessage)),
        )
        .finally(() => setLoading(false)),
    [load, errorMessage],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { items, loading, error, refresh };
}
