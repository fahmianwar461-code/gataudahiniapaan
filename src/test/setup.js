import { expect } from 'vitest';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  value: () => ({
    setTransform() {},
    save() {},
    restore() {},
    beginPath() {},
    arc() {},
    fill() {},
    fillRect() {},
    createLinearGradient() { return { addColorStop() {} }; },
    set globalCompositeOperation(_value) {},
    set fillStyle(_value) {},
  }),
});
