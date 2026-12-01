export function notifyCartUpdated() {
  window.dispatchEvent(new Event('citadel:cart-updated'));
}
