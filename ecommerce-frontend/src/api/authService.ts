import axiosClient from "./axiosClient";

import type {
  AuthResponse,
} from "../types/auth";

// =====================================================
// LOGIN REQUEST
// =====================================================

export interface LoginRequest {
  email: string;
  password: string;
}

// =====================================================
// REGISTER REQUEST
// =====================================================

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
}

// =====================================================
// AUTH SERVICE
// =====================================================

export const authService = {

  // ===================================================
  // LOGIN
  // POST /api/auth/login
  // ===================================================

  async login(
    request: LoginRequest
  ): Promise<AuthResponse> {

    const response =
      await axiosClient.post<AuthResponse>(
        "/auth/login",
        request
      );

    return response.data;
  },

  // ===================================================
  // REGISTER
  // POST /api/auth/register
  // ===================================================

  async register(
    request: RegisterRequest
  ): Promise<AuthResponse> {

    const response =
      await axiosClient.post<AuthResponse>(
        "/auth/register",
        request
      );

    return response.data;
  },

};