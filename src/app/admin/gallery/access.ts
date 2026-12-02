import type { CurrentStaff } from "@/server/auth/dal";

/** Who may add and remove gallery photos and videos: administrators and the events team. */
export const canManageGallery = (staff: Pick<CurrentStaff, "roles">) =>
  staff.roles.includes("admin") || staff.roles.includes("events");
