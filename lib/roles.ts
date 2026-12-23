export type UserRole = "user" | "operator" | "admin"

export const roleDashboardPaths = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const satisfies Record<UserRole, string>

export function normalizeRole(value: unknown): UserRole {
  return value === "operator" || value === "admin" ? value : "user"
}

export function dashboardPathForRole(role: unknown): string {
  return roleDashboardPaths[normalizeRole(role)]
}

export function roleFromUser(user: unknown): UserRole {
  if (user && typeof user === "object" && "role" in user) {
    return normalizeRole((user as { role?: unknown }).role)
  }
  return "user"
}

export function roleFromAccountType(accountType: unknown): UserRole {
  return accountType === "Farmer group" ? "operator" : "user"
}

export function roleLabel(role: UserRole): string {
  return role.charAt(0).toUpperCase() + role.slice(1)
}
