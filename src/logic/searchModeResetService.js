// src/logic/searchModeResetService.js
/**
 * Global signal emitter for search mode lifecycles:
 * - cardClosedListeners: fired when a flower card closes so active search can re-focus keypad for the next flower
 * - resetListeners: fired when completely resetting navigation (e.g. 🏠 Home)
 */
const cardClosedListeners = new Set();
const resetListeners = new Set();

export function emitFlowerCardClosed() {
  cardClosedListeners.forEach((cb) => {
    try {
      cb();
    } catch (e) {
      console.warn('[searchModeResetService] Error in cardClosed listener:', e);
    }
  });
}

export function onFlowerCardClosed(cb) {
  if (typeof cb === 'function') {
    cardClosedListeners.add(cb);
  }
  return () => {
    cardClosedListeners.delete(cb);
  };
}

export function emitResetSearchMode() {
  resetListeners.forEach((cb) => {
    try {
      cb();
    } catch (e) {
      console.warn('[searchModeResetService] Error in reset listener:', e);
    }
  });
}

export function onResetSearchMode(cb) {
  if (typeof cb === 'function') {
    resetListeners.add(cb);
  }
  return () => {
    resetListeners.delete(cb);
  };
}
