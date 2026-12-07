import { createContext, useState } from "react";
import type { ReactNode } from "react";

import { authService } from "../services/authService";

import type {
  AuthUser,
  LoginInput,
  LoginResponse,
} from "../types/auth";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (data: LoginInput) => Promise<AuthUser>;
  logout: () => void;
}

export const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] =
    useState<LoginResponse | null>(null);

  const user = session?.user ?? null;
  const token = session?.accessToken ?? null;

  const isAuthenticated = Boolean(token && user);

  const isAdmin =
    user?.roles.includes("administrador") ?? false;

  async function login(
    data: LoginInput
  ): Promise<AuthUser> {
    const response = await authService.login(data);

    setSession(response);

    return response.user;
  }

  function logout() {
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}