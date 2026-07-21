import { useEffect, useState } from 'react';

// Delays updating the returned value until `delay` ms after the last
// change — keeps the search box from firing a request per keystroke.
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
