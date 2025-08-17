import { apiRequest } from "./queryClient";
import type { LoginCredentials, InsertUser, User } from "@shared/schema";

export interface AuthUser {
  id: string;
  username: string;
  fullName?: string | null;
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  const response = await apiRequest("POST", "/api/auth/login", credentials);
  const data = await response.json();
  return data.user;
}

export async function signup(userData: InsertUser): Promise<AuthUser> {
  const response = await apiRequest("POST", "/api/auth/signup", userData);
  const data = await response.json();
  return data.user;
}

export async function logout(): Promise<void> {
  await apiRequest("POST", "/api/auth/logout");
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await apiRequest("GET", "/api/auth/me");
    const data = await response.json();
    return data.user;
  } catch (error) {
    return null;
  }
}
