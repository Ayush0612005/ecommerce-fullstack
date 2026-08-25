// =====================================================
// AUTH TYPES
// =====================================================

export type Role = "CUSTOMER" | "ADMIN";

// =====================================================
// AUTH USER
// =====================================================

export interface AuthUser {
  userId: number;
  name: string;
  email: string;
  role: Role;
}

// =====================================================
// AUTH RESPONSE
// =====================================================

export interface AuthResponse {
  userId: number;
  name: string;
  email: string;
  role: Role;
  token: string;
  message: string;
}