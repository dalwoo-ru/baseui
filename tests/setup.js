// jsdom lacks a few browser APIs the components use.
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.matchMedia ??= (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false });
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
window.HTMLElement.prototype.scrollIntoView ??= () => {};
window.Element.prototype.getAnimations ??= () => [];
afterEach(cleanup);
globalThis.CSS ??= {};
globalThis.CSS.supports ??= () => false;
import '@testing-library/jest-dom/vitest';
