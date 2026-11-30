import "server-only";
import { redirect } from "next/navigation";
import { formDef, kindsForRoles, type FormKind } from "@/lib/forms";
import { getStore } from "../db";
import type { Submission } from "../db/types";
import { readSession } from "./session";

/**
 * DATA ACCESS LAYER for the admin area.
 * Every admin page and server action goes through these functions, so the
 * session and role checks happen next to the data, never only in the UI.
 */

export type CurrentStaff = { id: string; name: string; email: string; roles: string[] };

/** The signed-in staff member, or null. */
export async function getStaff(): Promise<CurrentStaff | null> {
  const session = await readSession();
  if (!session) return null;
  const store = await getStore();
  const staff = await store.findStaffById(session.sid);
  if (!staff || !staff.active) return null;
  return { id: staff.id, name: staff.name, email: staff.email, roles: staff.roles };
}

/** The signed-in staff member; redirects to the login page otherwise. */
export async function requireStaff(): Promise<CurrentStaff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

/** Can this staff member see this kind of submission? */
export function canSee(staff: CurrentStaff, kind: string): boolean {
  return (kindsForRoles(staff.roles) as string[]).includes(kind);
}

/** Load one submission, enforcing role access (sensitive kinds included). */
export async function getSubmissionForStaff(staff: CurrentStaff, id: string): Promise<Submission | null> {
  const store = await getStore();
  const sub = await store.getSubmission(id);
  if (!sub || !canSee(staff, sub.kind)) return null;
  return sub;
}

export const labelFor = (kind: string) => {
  try {
    return formDef(kind as FormKind).label;
  } catch {
    return kind;
  }
};
