import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authService } from "../api/authService";

import type {
  AuthResponse,
  AuthUser,
} from "../types/auth";

import { tokenStorage } from "../utils/tokenStorage";

// =====================================================
// AUTH CONTEXT TYPE
// =====================================================

interface AuthContextType {

  user: AuthUser | null;

  token: string | null;

  isAuthenticated: boolean;

  isCustomer: boolean;

  isAdmin: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<AuthResponse>;

  register: (
    name: string,
    email: string,
    password: string,
    phoneNumber: string
  ) => Promise<AuthResponse>;

  logout: () => void;
}

// =====================================================
// CONTEXT
// =====================================================

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

// =====================================================
// PROVIDER PROPS
// =====================================================

interface AuthProviderProps {
  children: ReactNode;
}

// =====================================================
// AUTH PROVIDER
// =====================================================

export function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  // ===================================================
  // RESTORE AUTHENTICATION
  // ===================================================

  useEffect(() => {

    const storedToken =
      tokenStorage.getToken();

    const storedUser =
      tokenStorage.getUser();

    if (
      storedToken &&
      storedUser
    ) {
      setToken(storedToken);
      setUser(storedUser);
    }

  }, []);

  // ===================================================
  // LOGIN
  // ===================================================

  const login = async (
    email: string,
    password: string
  ): Promise<AuthResponse> => {

    const response =
      await authService.login({
        email,
        password,
      });

    const authenticatedUser: AuthUser = {
      userId: response.userId,
      name: response.name,
      email: response.email,
      role: response.role,
    };

    tokenStorage.setToken(
      response.token
    );

    tokenStorage.setUser(
      authenticatedUser
    );

    setToken(response.token);
    setUser(authenticatedUser);

    return response;
  };

  // ===================================================
  // REGISTER
  // ===================================================

  const register = async (
    name: string,
    email: string,
    password: string,
    phoneNumber: string
  ): Promise<AuthResponse> => {

    const response =
      await authService.register({
        name,
        email,
        password,
        phoneNumber,
      });

    const authenticatedUser: AuthUser = {
      userId: response.userId,
      name: response.name,
      email: response.email,
      role: response.role,
    };

    tokenStorage.setToken(
      response.token
    );

    tokenStorage.setUser(
      authenticatedUser
    );

    setToken(response.token);
    setUser(authenticatedUser);

    return response;
  };

  // ===================================================
  // LOGOUT
  // ===================================================

  const logout = () => {

    tokenStorage.clear();

    setToken(null);
    setUser(null);
  };

  // ===================================================
  // CONTEXT VALUE
  // ===================================================

  const value: AuthContextType = {

    user,

    token,

    isAuthenticated:
      !!token && !!user,

    isCustomer:
      user?.role === "CUSTOMER",

    isAdmin:
      user?.role === "ADMIN",

    login,

    register,

    logout,
  };

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

// =====================================================
// CUSTOM HOOK
// =====================================================

export function useAuth(): AuthContextType {

  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}