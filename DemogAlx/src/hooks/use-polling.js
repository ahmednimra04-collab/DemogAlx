import { useRef, useState, useEffect, useCallback } from 'react';

// ----------------------------------------------------------------------

function isAbortError(error) {
  return (
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError' ||
    error?.code === 'ERR_CANCELED'
  );
}

function updateIfChanged(previous, next) {
  return Object.is(previous, next) ? previous : next;
}

/**
 * Poll an async fetcher with chained timeouts, request cancellation and a stale-data signal.
 * Fetchers receive an AbortSignal and should resolve with JSON-serialisable data.
 */
export default function usePolling(fetcher, { intervalMs = 5000, enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled);

  const dataRef = useRef(null);
  const lastSerializedRef = useRef(null);
  const runRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setIsLoading((previous) => updateIfChanged(previous, false));
      return undefined;
    }

    let cancelled = false;
    let timerId = null;
    let activeController = null;

    const clearTimer = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    let run;

    const schedule = () => {
      clearTimer();
      if (!cancelled) {
        timerId = setTimeout(() => {
          run();
        }, intervalMs);
      }
    };

    run = async () => {
      clearTimer();

      if (cancelled) {
        return;
      }

      // Do not poll background tabs; visibilitychange will resume immediately.
      if (document.hidden) {
        schedule();
        return;
      }

      if (activeController) {
        activeController.abort();
      }

      const controller = new AbortController();
      activeController = controller;

      try {
        const result = (await fetcher({ signal: controller.signal })) ?? {};

        if (cancelled || controller.signal.aborted) {
          return;
        }

        const serialized = JSON.stringify(result);
        if (serialized !== lastSerializedRef.current) {
          lastSerializedRef.current = serialized;
          dataRef.current = result;
          setData(result);
        }

        setError((previous) => updateIfChanged(previous, null));
        setIsStale((previous) => updateIfChanged(previous, false));
        setIsLoading((previous) => updateIfChanged(previous, false));
      } catch (requestError) {
        if (cancelled || controller.signal.aborted || isAbortError(requestError)) {
          return;
        }

        const message = requestError?.message || 'Unable to load the latest data';
        setError((previous) => updateIfChanged(previous, message));

        if (dataRef.current !== null) {
          setIsStale((previous) => updateIfChanged(previous, true));
        }

        setIsLoading((previous) => updateIfChanged(previous, false));
      } finally {
        if (activeController === controller) {
          activeController = null;
          if (!cancelled) {
            schedule();
          }
        }
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !cancelled) {
        clearTimer();
        run();
      }
    };

    runRef.current = run;
    document.addEventListener('visibilitychange', handleVisibilityChange);
    run();

    return () => {
      cancelled = true;
      clearTimer();
      if (activeController) {
        activeController.abort();
      }
      if (runRef.current === run) {
        runRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, fetcher, intervalMs]);

  const refresh = useCallback(() => {
    runRef.current?.();
  }, []);

  return { data, error, isStale, isLoading, refresh };
}
