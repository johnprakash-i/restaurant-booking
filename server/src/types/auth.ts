export type UserRole = "user" | "owner" | "admin";

export interface AuthPayload {
  userId: string;
  role: UserRole;
}

