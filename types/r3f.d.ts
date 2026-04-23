/**
 * Globally extend the JSX namespace with React Three Fiber's intrinsic
 * elements (group, mesh, primitive, directionalLight, ambientLight, etc.)
 *
 * Next.js 14's type checker runs in a separate worker and may not pick up
 * the `declare global` augmentation from @react-three/fiber automatically.
 * This explicit re-declaration ensures it is always included.
 *
 * Without this, TypeScript reports:
 *   "Property 'group' does not exist on type 'JSX.IntrinsicElements'"
 */
import type { ThreeElements } from '@react-three/fiber';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
