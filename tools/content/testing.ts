import type { Documents, Store } from './publish.ts';

// A store for tests that keeps the documents in memory, and remembers each write and the order of the work.
export function fakeStore(documents: Documents = {}) {
  const writes: Documents[] = [];
  const work: string[] = [];
  const store: Store = {
    read: async (paths) =>
      Object.fromEntries(
        paths.flatMap((path) => (documents[path] ? [[path, documents[path]]] : [])),
      ),
    list: async (collection) =>
      Object.keys(documents).filter((path) => path.startsWith(`${collection}/`)),
    write: async (changed) => {
      writes.push(changed);
      work.push(...Object.keys(changed).map((path) => `write ${path}`));
      Object.assign(documents, changed);
    },
    remove: async (paths) => {
      work.push(...paths.map((path) => `remove ${path}`));
      for (const path of paths) delete documents[path];
    },
  };
  return { store, documents, writes, work };
}
