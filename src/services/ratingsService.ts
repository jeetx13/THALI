import {
  onAuthStateChanged,
  signInAnonymously,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type { RatingRecord, RatingRecordMap } from '../data/menu';
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  buildRatingPayload,
  classifyFirebaseError,
  getIstLastDaysBounds,
  isOwnedRatingDocId,
  makeRatingDocId,
  makeVoteKey,
  parseFirestoreRatingDoc,
  RATINGS_WINDOW_DAYS,
  type RatingDraft,
} from '../utils/ratings';

export interface AnonymousAuthHandlers {
  onReady: (user: User) => void;
  onError: (error: unknown) => void;
}

/**
 * Signs visitors in silently via Firebase Anonymous Authentication (no login screen).
 */
export function startAnonymousAuth({ onReady, onError }: AnonymousAuthHandlers): Unsubscribe {
  let signInAttempted = false;
  let cancelled = false;
  let lastReadyUid: string | null = null;

  const notifyReady = (user: User) => {
    if (cancelled || lastReadyUid === user.uid) return;
    lastReadyUid = user.uid;
    onReady(user);
  };

  const unsubscribe = onAuthStateChanged(
    auth,
    async (user) => {
      if (cancelled) return;
      if (user) {
        notifyReady(user);
        return;
      }
      if (signInAttempted) return;
      signInAttempted = true;
      try {
        const cred = await signInAnonymously(auth);
        notifyReady(cred.user);
      } catch (error) {
        if (!cancelled) {
          onError(error);
        }
      }
    },
    (error) => {
      if (!cancelled) {
        onError(error);
      }
    },
  );

  return () => {
    cancelled = true;
    unsubscribe();
  };
}

export interface RecentRatingsUpdate {
  sharedRecords: RatingRecord[];
  myVotes: RatingRecordMap;
  fromCache: boolean;
}

export interface SubscribeRecentRatingsParams {
  now: Date;
  uid: string;
  onData: (update: RecentRatingsUpdate) => void;
  onError: (error: unknown) => void;
}

const RATINGS_COLLECTION = 'ratings';
const RATINGS_QUERY_LIMIT = 500;

/**
 * Listens live to ratings within the last 28 days (Asia/Kolkata), newest dates first.
 */
export function subscribeToRecentRatings({
  now,
  uid,
  onData,
  onError,
}: SubscribeRecentRatingsParams): Unsubscribe {
  if (!auth.currentUser || !uid || auth.currentUser.uid !== uid) {
    onError(new Error('Anonymous sign-in must finish before loading ratings.'));
    return () => {};
  }

  const { startDateIso, endDateIso } = getIstLastDaysBounds(now, RATINGS_WINDOW_DAYS);

  const liveQuery = query(
    collection(db, RATINGS_COLLECTION),
    where('dateIso', '>=', startDateIso),
    where('dateIso', '<=', endDateIso),
    orderBy('dateIso', 'desc'),
    limit(RATINGS_QUERY_LIMIT),
  );

  return onSnapshot(
    liveQuery,
    (snapshot) => {
      const sharedRecords: RatingRecord[] = [];
      const myVotes: RatingRecordMap = {};

      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as Record<string, unknown>;
        const rawUpdated = data.updatedAt;
        const updatedAtIso =
          rawUpdated instanceof Timestamp ? rawUpdated.toDate().toISOString() : null;

        const parsed = parseFirestoreRatingDoc(docSnap.id, data, updatedAtIso);
        if (!parsed) continue;

        sharedRecords.push(parsed);
        if (isOwnedRatingDocId(docSnap.id, uid, parsed.dateIso, parsed.mealId)) {
          myVotes[makeVoteKey(parsed.dateIso, parsed.mealId)] = parsed;
        }
      }

      onData({
        sharedRecords,
        myVotes,
        fromCache: snapshot.metadata.fromCache,
      });
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(error, OperationType.LIST, RATINGS_COLLECTION);
      console.error('Firestore Error: ', JSON.stringify(errInfo));
      onError(error);
    },
  );
}

/**
 * Writes/overwrites a rating at `ratings/{uid}_{dateIso}_{mealId}` with the exact 5 fields:
 * floorId, mealId, dateIso, score, updatedAt (serverTimestamp).
 */
export async function saveRatingToFirestore(uid: string, draft: RatingDraft): Promise<string> {
  if (!auth.currentUser || !uid || auth.currentUser.uid !== uid) {
    handleFirestoreError(
      new Error('Anonymous sign-in must finish before saving a rating.'),
      OperationType.WRITE,
      RATINGS_COLLECTION,
    );
  }

  const docId = makeRatingDocId(uid, draft.dateIso, draft.mealId);
  const path = `${RATINGS_COLLECTION}/${docId}`;
  const payload = {
    ...buildRatingPayload(draft),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, RATINGS_COLLECTION, docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export { classifyFirebaseError };
