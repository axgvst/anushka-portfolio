import { useLayoutEffect } from 'react';

let locks = 0;
let restore = () => {};

export function useScrollLock(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    if (locks === 0) {
      const { documentElement, body } = document;
      const previousRootOverflow = documentElement.style.overflowY;
      const previousBodyOverflow = body.style.overflowY;
      documentElement.style.overflowY = 'hidden';
      restore = () => {
        documentElement.style.overflowY = previousRootOverflow;
        body.style.overflowY = previousBodyOverflow;
      };
    }
    locks += 1;

    return () => {
      locks -= 1;
      if (locks === 0) restore();
    };
  }, [active]);
}
