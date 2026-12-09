import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

const cache = globalThis as unknown as { pistaFirestore?: Firestore };

export function useFirestore(): boolean {
  if (process.env.FIRESTORE_DISABLED === "1") return false;
  if (process.env.FIREBASE_SERVICE_ACCOUNT?.trim()) return true;
  if (
    process.env.FIREBASE_PRIVATE_KEY?.trim() &&
    process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
    process.env.FIREBASE_PROJECT_ID?.trim()
  ) {
    return true;
  }
  return Boolean(process.env.K_SERVICE?.trim() || process.env.GCLOUD_PROJECT?.trim());
}

export function firestore(): Firestore {
  if (cache.pistaFirestore) return cache.pistaFirestore;
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
    if (raw) {
      initializeApp({ credential: cert(JSON.parse(raw) as object) });
    } else if (
      process.env.FIREBASE_PRIVATE_KEY?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PROJECT_ID?.trim()
    ) {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
        }),
      });
    } else {
      initializeApp({
        credential: applicationDefault(),
        projectId: process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID,
      });
    }
  }
  cache.pistaFirestore = getFirestore();
  return cache.pistaFirestore;
}
