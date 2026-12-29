import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

import type { Alert } from './alerts.ts';
import type { AlertState, Outbox } from './outbox.ts';
import type { Documents, Store } from './publish.ts';

// The admin key: a secret of the GitHub job, or a file in the encrypted config folder.
const KEY_FILE = join(import.meta.dirname, '../../config/service-account.json');

export function connect() {
  const key =
    process.env.FIREBASE_SERVICE_ACCOUNT ||
    (existsSync(KEY_FILE) && readFileSync(KEY_FILE, 'utf8'));
  if (!key) {
    throw new Error(
      'No admin key: set FIREBASE_SERVICE_ACCOUNT or add config/service-account.json',
    );
  }
  return initializeApp({ credential: cert(JSON.parse(key)) });
}

export function firestoreStore(app: ReturnType<typeof connect>): Store {
  const firestore = getFirestore(app);
  return {
    read: async (paths) => {
      const snapshots = await firestore.getAll(...paths.map((path) => firestore.doc(path)));
      const documents: Documents = {};
      for (const snapshot of snapshots) {
        if (snapshot.exists) documents[snapshot.ref.path] = snapshot.data();
      }
      return documents;
    },
    write: async (documents) => {
      const batch = firestore.batch();
      for (const [path, document] of Object.entries(documents)) {
        batch.set(firestore.doc(path), document as FirebaseFirestore.DocumentData);
      }
      await batch.commit();
    },
    list: async (collection) =>
      (await firestore.collection(collection).listDocuments()).map(({ path }) => path),
    remove: async (paths) => {
      const batch = firestore.batch();
      for (const path of paths) batch.delete(firestore.doc(path));
      await batch.commit();
    },
  };
}

export function firestoreOutbox(app: ReturnType<typeof connect>): Outbox {
  const firestore = getFirestore(app);
  const alerts = firestore.collection('alerts');
  const waiting: AlertState = 'waiting';
  const sending: AlertState = 'sending';
  return {
    waiting: async () => {
      const { docs } = await alerts.where('state', '==', waiting).get();
      return docs.map((document) => document.data() as Alert);
    },
    claim: (id) =>
      firestore.runTransaction(async (transaction) => {
        const document = alerts.doc(id);
        if ((await transaction.get(document)).get('state') !== waiting) return false;
        transaction.update(document, { state: sending });
        return true;
      }),
    mark: async (id, state) => {
      await alerts.doc(id).update({ state });
    },
  };
}
