export const USER_ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ORG_ADMIN: "ORG_ADMIN",
  REPORTING_MANAGER: "REPORTING_MANAGER",
  EMPLOYEE: "EMPLOYEE",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const isUserRole = (value: unknown): value is UserRole =>
  Object.values(USER_ROLES).some((role) => role === value);

export const ACCOUNT_STATUS = {
  ACTIVE: "ACTIVE",
  DISABLED: "DISABLED",
} as const;
