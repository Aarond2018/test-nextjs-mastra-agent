import { adminFirestore } from "./firebase-admin";

export type UserRole = "admin" | "user" | "blocked";

const ALLOWED_ROLES: UserRole[] = ["admin", "user"];

export async function getUserRole(uid: string): Promise<UserRole | null> {
  const doc = await adminFirestore.collection("users").doc(uid).get();

  if (!doc.exists) return null;

  const data = doc.data() as { role: UserRole };
  return data.role ?? null;
}

export async function isUserAuthorized(uid: string): Promise<boolean> {
  const role = await getUserRole(uid);
  if (!role) return false;
  return ALLOWED_ROLES.includes(role);
}
