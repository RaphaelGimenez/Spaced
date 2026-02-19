import { useEffect, useState } from 'react';

export function useOutlines(active: boolean) {
  const [outlines, setOutlines] = useState(false);

  useEffect(() => {
    if (!active) setOutlines(false);
  }, [active]);

  useEffect(() => {
    const ID = '__spaced_outlines';
    const css = `* { outline: 1px solid rgba(255,100,60,0.55) !important; }`;

    function inject(doc: Document) {
      if (doc.getElementById(ID)) return;
      const el = doc.createElement('style');
      el.id = ID;
      el.textContent = css;
      doc.head?.appendChild(el);
    }
    function eject(doc: Document) {
      doc.getElementById(ID)?.remove();
    }
    function forEachFrame(fn: (doc: Document) => void) {
      fn(document);
      document.querySelectorAll('iframe').forEach((f) => {
        try {
          if (f.contentDocument) fn(f.contentDocument);
        } catch { /* cross-origin */ }
      });
    }

    if (outlines) {
      forEachFrame(inject);
      return () => forEachFrame(eject);
    } else {
      forEachFrame(eject);
    }
  }, [outlines]);

  return { outlines, setOutlines };
}
