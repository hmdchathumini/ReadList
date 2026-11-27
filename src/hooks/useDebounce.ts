import { useEffect, useState } from 'react';

/**
 * Delays updating the returned value until `delayMs` has elapsed
 * since the last change to `value`. Prevents excessive API calls while typing.
 */
export function useDebounce<T>(value: T, delayMs: number = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
