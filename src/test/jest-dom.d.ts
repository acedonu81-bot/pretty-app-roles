// vitest 5 cambió los parámetros de tipo de Assertion y los comprobadores de
// jest-dom (toBeInTheDocument…) se declaran ahora en Matchers.
import 'vitest';
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any
  interface Matchers<R = any, T = any> extends TestingLibraryMatchers<any, R> {}
}
