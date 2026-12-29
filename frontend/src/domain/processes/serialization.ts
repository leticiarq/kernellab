import type { ComputerConfig, ComputerAction } from './types';
export const COMPUTER_IMPORT_BYTES = 1048576;
export function utf8Bytes(text: string): number {
  let bytes = 0;
  for (const c of text) {
    const n = c.codePointAt(0)!;
    bytes += n <= 127 ? 1 : n <= 2047 ? 2 : n <= 65535 ? 3 : 4;
  }
  return bytes;
}
export const serializeComputer = (
  config: ComputerConfig,
  actions: readonly ComputerAction[],
) =>
  JSON.stringify({
    schema: 'kernellab.computer',
    version: actions.some((a) => a.type === 'scheduler.configure') ? 3 : 2,
    config,
    actions,
  });
