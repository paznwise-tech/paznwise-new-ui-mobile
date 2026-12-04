import { File } from 'expo-file-system';

/**
 * A FormData file part that Expo's fetch can send.
 *
 * Expo installs `expo/fetch` as the global `fetch`, and it rejects React
 * Native's `{ uri, name, type }` parts with "Unsupported FormDataPart
 * implementation", so every upload failed before reaching the server. It
 * accepts any object with `name`, `type` and `bytes()`; the bytes are read
 * from the local file only when the request is sent.
 */
export function formFile(uri: string, name: string, type: string): Blob {
  return {
    name,
    type,
    bytes: async () => new Uint8Array(await new File(uri).arrayBuffer()),
  } as unknown as Blob;
}
