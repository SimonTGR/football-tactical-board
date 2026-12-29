import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Installs a roving-tabindex fallback for role="toolbar" containers
 * ONLY when native HTML `focusgroup` is unsupported, per Modern Web Guidance.
 */
export function useToolbarFocusgroupFallback(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    if ('focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLElement>('button:not([hidden])'));

    const init = () => {
      const items = getItems();
      if (items.length === 0) return;
      const hasZero = items.some((b) => b.tabIndex === 0);
      if (!hasZero) {
        items.forEach((b, i) => {
          b.tabIndex = i === 0 ? 0 : -1;
        });
      }
    };

    init();

    const onFocusIn = (e: FocusEvent) => {
      const items = getItems();
      const target = e.target as HTMLElement | null;
      if (!target || !items.includes(target)) return;
      items.forEach((b) => {
        b.tabIndex = b === target ? 0 : -1;
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const items = getItems();
      if (items.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      const idx = active ? items.indexOf(active) : -1;
      if (idx === -1) return;

      const vertical = bar.getAttribute('aria-orientation') === 'vertical';
      const rtl = getComputedStyle(bar).direction === 'rtl';

      let nextIdx: number | null = null;
      if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      } else if (vertical) {
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
      } else {
        if (e.key === 'ArrowRight') nextIdx = (idx + (rtl ? -1 : 1) + items.length) % items.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx + (rtl ? 1 : -1) + items.length) % items.length;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        items.forEach((b, i) => {
          b.tabIndex = i === nextIdx ? 0 : -1;
        });
        items[nextIdx].focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);

    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, [ref]);
}
