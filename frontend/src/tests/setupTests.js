import '@testing-library/jest-dom/vitest';

if (!globalThis.crypto?.randomUUID) {
  globalThis.crypto = {
    randomUUID: () => `test-${Math.random().toString(16).slice(2)}`,
  };
}

if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => {};
}
