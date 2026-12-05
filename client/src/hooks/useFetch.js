import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/apiErrors';

/**
 * Runs `fetcher()` whenever it changes and tracks loading / error / data.
 *
 * The caller wraps `fetcher` in useCallback with its filters as dependencies,
 * so the request re-runs only when a filter really changes (no duplicate fetches).
 * `refetch()` reloads the same data, e.g. after a create or delete.
 */
export default function useFetch(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // If the filters change before the old request returns, ignore the stale answer
    let isCurrent = true;
    setLoading(true);
    setError('');

    fetcher()
      .then((response) => {
        if (isCurrent) setData(response);
      })
      .catch((err) => {
        if (isCurrent) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [fetcher, reloadCount]);

  const refetch = useCallback(() => setReloadCount((count) => count + 1), []);

  return { data, loading, error, refetch };
}
