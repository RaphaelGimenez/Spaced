import { createRoot } from 'react-dom/client';
import SpacingOverlay from './SpacingOverlay';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    const host = document.createElement('div');
    host.id = '__spaced_host';
    host.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
    const shadow = host.attachShadow({ mode: 'open' });

    const container = document.createElement('div');
    shadow.appendChild(container);

    document.documentElement.appendChild(host);
    createRoot(container).render(<SpacingOverlay />);
  },
});
