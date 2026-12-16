import { useCallback, useEffect, useState, type DependencyList } from 'react';
import { getErrorMessage } from '../utils/errors';

interface Settled<T> {
  /** Identifies which load produced this result. */
  key: string;
  data: T | undefined;
  error: string | undefined;
}

export interface UseAsyncResult<T> {
  data: T | undefined;
  loading: boolean;
  error: string | undefined;
  reload: () => void;
  setData: (updater: (previous: T | undefined) => T | undefined) => void;
}

/**
 * Runs an async loader on mount and whenever deps change; tracks loading and error state.
 * Deps should be primitives (ids, filters) because they identify the load.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: DependencyList): UseAsyncResult<T> {
  const [reloadCount, setReloadCount] = useState(0);
  const [settled, setSettled] = useState<Settled<T>>();
  const key = [reloadCount, ...deps].map(String).join('|');

  useEffect(() => {
    let active = true;
    loader()
      .then((data) => {
        if (active) setSettled({ key, data, error: undefined });
      })
      .catch((error: unknown) => {
        if (active) setSettled({ key, data: undefined, error: getErrorMessage(error) });
      });
    return () => {
      active = false;
    };
    // `key` captures deps + reload count; the loader closure is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const setData = useCallback(
    (updater: (previous: T | undefined) => T | undefined) =>
      setSettled((previous) => (previous ? { ...previous, data: updater(previous.data) } : previous)),
    [],
  );

  const current = settled?.key === key ? settled : undefined;
  return {
    data: current?.data,
    loading: !current,
    error: current?.error,
    reload,
    setData,
  };
}
