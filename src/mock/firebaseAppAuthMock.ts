// ============================================================================
// MOCK MODE: src/firebase/auth replacement. Re-exports the app-level auth
// functions implemented on top of the in-memory auth fake. The real
// firebase/auth.ts mixes SDK calls with business logic (syncRegisteredAccount
// etc.), which needs the Firestore fake — imported through the SDK shim.
// ============================================================================
import type { User } from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword as sdkSignIn,
  signOut as sdkSignOut,
  updateProfile as sdkUpdateProfile,
  deleteUser,
  getIdToken as sdkGetIdToken,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  unlink,
  updatePassword,
} from "firebase/auth";
import { createUserProfileDoc, syncRegisteredAccount, deleteUserData } from "../firebase/firestore";
import { deleteUserStorageFolder } from "../firebase/storage";
import { MOCK_EMAIL, MOCK_NAME, MOCK_UID } from "./firebaseAuthMock";
import { db } from "./firebaseConfigMock";

export interface OnyUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export async function registerWithEmailPassword(
  email: string,
  pass: string,
  displayName: string,
  phoneNumber?: string,
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(db as never, email, pass);
  const user = credential.user;
  if (displayName.trim()) {
    await sdkUpdateProfile(user as never, { displayName: displayName.trim() });
  }
  await createUserProfileDoc(user.uid, {
    email: user.email || email,
    displayName: displayName.trim() || "Friend",
    phoneNumber: (phoneNumber || "").trim(),
  });
  return user as unknown as User;
}

export async function loginWithEmailPassword(email: string, pass: string): Promise<User> {
  const credential = await sdkSignIn(db as never, email, pass);
  const user = credential.user;
  await syncRegisteredAccount({
    uid: user.uid,
    displayName: user.displayName || email.split("@")[0] || "Friend",
    email: user.email || email,
    phoneNumber: undefined,
  } as never);
  return user as unknown as User;
}

export async function loginWithGoogle(): Promise<User> {
  const credential = await linkWithPopup(db as never, { __mockProvider: true } as never);
  const user = credential.user;
  await syncRegisteredAccount({
    uid: user.uid,
    displayName: user.displayName || user.email?.split("@")[0] || "Friend",
    email: user.email || "",
    phoneNumber: undefined,
  } as never);
  return user as unknown as User;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(db as never, email);
}

export async function changeUserPassword(_currentPassword: string, newPassword: string): Promise<void> {
  await updatePassword(db as never, newPassword);
}

export async function reauthenticateForSensitiveAction(_password?: string): Promise<void> {
  await reauthenticateWithCredential(db as never, { __mockCred: true } as never);
}

export async function linkGoogleProvider(): Promise<User> {
  const credential = await linkWithPopup(db as never, { __mockProvider: true } as never);
  return credential.user as unknown as User;
}

export async function unlinkGoogleProvider(): Promise<void> {
  await unlink(db as never, "google.com");
}

export async function logoutUser(): Promise<void> {
  await sdkSignOut(db as never);
}

export async function getCurrentIdToken(_forceRefresh = false): Promise<string | null> {
  console.log("[BILLING-DBG] getCurrentIdToken -> mock token");
  return "mock-id-token";
}

export async function deleteUserAccount(_reauthPassword?: string): Promise<void> {
  await deleteUserStorageFolder(MOCK_UID).catch(() => {});
  await deleteUserData(MOCK_UID);
  await deleteUser(db as never);
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(db as never, callback);
}

export { MOCK_EMAIL, MOCK_NAME, MOCK_UID };
