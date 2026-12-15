import { Platform } from 'react-native';

export function setupWebViewport() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  // 1. Inject or update viewport meta tag for full edge-to-edge iOS viewport-fit=cover
  let metaViewport = document.querySelector('meta[name="viewport"]');
  if (!metaViewport) {
    metaViewport = document.createElement('meta');
    metaViewport.name = 'viewport';
    document.head.appendChild(metaViewport);
  }
  metaViewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';

  // 2. Inject iOS Web App Full-Screen capability
  let metaCapable = document.querySelector('meta[name="apple-mobile-web-app-capable"]');
  if (!metaCapable) {
    metaCapable = document.createElement('meta');
    metaCapable.name = 'apple-mobile-web-app-capable';
    metaCapable.content = 'yes';
    document.head.appendChild(metaCapable);
  }

  let metaStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (!metaStatus) {
    metaStatus = document.createElement('meta');
    metaStatus.name = 'apple-mobile-web-app-status-bar-style';
    metaStatus.content = 'black-translucent';
    document.head.appendChild(metaStatus);
  }

  // 3. Inject unified background & 100% viewport height CSS rules
  const styleId = 'mobile-app-frame-css';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.innerHTML = `
    html, body {
      background-color: #051b1a !important;
      margin: 0 !important;
      padding: 0 !important;
      height: 100% !important;
      height: 100dvh !important;
      width: 100% !important;
      overflow: hidden !important;
      -webkit-user-select: none;
      user-select: none;
    }
    #root {
      background-color: #051b1a !important;
      display: flex !important;
      height: 100% !important;
      height: 100dvh !important;
      width: 100% !important;
      justify-content: center !important;
      align-items: center !important;
    }
    .app-phone-shell {
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      height: 100dvh !important;
      max-height: 100% !important;
      border-radius: 0 !important;
      border: none !important;
      box-shadow: none !important;
      background-color: #051b1a !important;
    }
    /* Large Desktop Monitors (> 950px with mouse): Centered Frame */
    @media (min-width: 951px) and (hover: hover) {
      #root {
        background-color: #031413 !important;
      }
      .app-phone-shell {
        max-width: 480px !important;
        height: 100vh !important;
        max-height: 940px !important;
        border-radius: 24px !important;
        border: 1px solid rgba(255, 255, 255, 0.15) !important;
        box-shadow: 0 0 50px rgba(0, 0, 0, 0.7) !important;
      }
    }
  `;
}
