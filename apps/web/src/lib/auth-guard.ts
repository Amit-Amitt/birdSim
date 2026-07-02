import { auth } from "~/auth";
import { redirect } from "next/navigation";

/**
 * Enforces authentication and authorization based on user roles.
 * Can be called inside Server Components or Server Actions.
 */
export async function requireRole(allowedRoles: ("USER" | "ADMIN")[]) {
  const session = await auth();
  
  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  if (!allowedRoles.includes(session.user.role)) {
    redirect("/");
  }

  return session.user;
}

/**
 * Checks if current authenticated user has ADMIN privileges.
 */
export async function requireAdmin() {
  return requireRole(["ADMIN"]);
}
