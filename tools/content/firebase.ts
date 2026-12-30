import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

import { label, ROOT } from '../label/current.ts';
import { readKey } from '../label/keys.ts';
import type { Alert } from './alerts.ts';
import type { AlertState, Outbox } from './outbox.ts';
import type { Documents, Store } from './publish.ts';

// Connects to the Firebase project of the label, with its admin key.
export function connect() {
  const key = readKey(ROOT, label, 'service-account.json', 'FIREBASE_SERVICE_ACCOUNT');
  const account = JSON.parse(key);
  return initializeApp({ credential: cert(account), projectId: account.project_id });
}

// Says what is about to be changed, before it is. The log of the GitHub job is public, so it does not name the project.
export function announce({ options }: ReturnType<typeof connect>): void {
  const project = process.env.CI ? '' : `, in the Firebase project ${options.projectId}`;
  console.log(`For ${label.name}${project}.`);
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
