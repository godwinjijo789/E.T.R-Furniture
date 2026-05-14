import { doc, getDoc, setDoc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { db, auth } from "./firebase";

export async function trackProductView(productId: string) {
  const user = auth.currentUser;
  if (!user) return;

  const sessionRef = doc(db, "userSessions", user.uid);
  try {
    const sessionDoc = await getDoc(sessionRef);
    if (!sessionDoc.exists()) {
      await setDoc(sessionRef, {
        browsingHistory: [productId],
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(sessionRef, {
        browsingHistory: arrayUnion(productId),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    console.error("Error tracking product view:", error);
  }
}

export async function getUserSession() {
  const user = auth.currentUser;
  if (!user) return null;

  const sessionRef = doc(db, "userSessions", user.uid);
  try {
    const sessionDoc = await getDoc(sessionRef);
    return sessionDoc.exists() ? sessionDoc.data() : null;
  } catch (error) {
    console.error("Error fetching user session:", error);
    return null;
  }
}

export async function updateUserPreferences(preferences: any) {
  const user = auth.currentUser;
  if (!user) return;

  const sessionRef = doc(db, "userSessions", user.uid);
  try {
    await updateDoc(sessionRef, {
      preferences: preferences,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error updating preferences:", error);
  }
}
