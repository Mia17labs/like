export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms = 280): (...args: A) => void {
  let t: ReturnType<typeof setTimeout> | undefined;
  return function (...args: A): void {
    try {
      clearTimeout(t);
    } catch {
      /* noop */
    }
    try {
      t = setTimeout(function () {
        fn(...args);
      }, ms);
    } catch {
      /* noop */
    }
  };
}
