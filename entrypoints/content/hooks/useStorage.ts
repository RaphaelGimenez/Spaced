import { useEffect, useState } from 'react';
import { DEFAULT_SIZE } from '../constants';

export function useStorage() {
  const [active, setActive] = useState(false);
  const [size, setSize] = useState(DEFAULT_SIZE);

  useEffect(() => {
    browser.storage.local.get(['active', 'size']).then((r) => {
      if (typeof r.active === 'boolean') setActive(r.active);
      if (typeof r.size === 'number') setSize(r.size);
    });

    function onChange(changes: Record<string, { newValue?: unknown }>) {
      if ('active' in changes) setActive(changes.active.newValue as boolean);
      if ('size' in changes) setSize(changes.size.newValue as number);
    }
    browser.storage.onChanged.addListener(onChange);
    return () => browser.storage.onChanged.removeListener(onChange);
  }, []);

  function saveSize(val: number) {
    const clamped = Math.max(1, Math.min(512, val));
    setSize(clamped);
    browser.storage.local.set({ size: clamped });
  }

  return { active, size, saveSize };
}
