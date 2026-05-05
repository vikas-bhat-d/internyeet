/**
 * Ink 3 compatibility shim.
 * - Box: adds `gap` and `flexWrap` props missing from Ink 3 types
 * - TextInput: fixes CJS/ESM interop (tsx gives us the whole exports object
 *   as the default, so we must pluck `.default` manually)
 */
// NOTE: this file MUST import directly from 'ink'/'ink-text-input', not from itself.
import { Box as _Box } from 'ink';
import type { ComponentProps, FC } from 'react';
import _TextInputModule from 'ink-text-input';

export const Box = _Box as FC<ComponentProps<typeof _Box> & { gap?: number; flexWrap?: string }>;

// CJS default-export fix
export const TextInput = ((_TextInputModule as unknown as { default: typeof _TextInputModule }).default ?? _TextInputModule) as unknown as FC<ComponentProps<typeof _TextInputModule>>;

export {
  Text,
  useInput,
  render,
  measureElement,
  type TextProps,
  type BoxProps,
  type DOMElement,
  type Key,
} from 'ink';




