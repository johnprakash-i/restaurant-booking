import { useMutation } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useAuthStore } from "../../store/auth.store";
import { User } from "../../types";

interface AuthResponse {
  user: User;
  accessToken: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: "user" | "owner";
}

export const useLoginMutation = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  return useMutation({
    mutationFn: async (payload: LoginInput) => {
      const response = await api.post<AuthResponse>("/auth/login", payload);
      return response.data;
    },
    onSuccess: (data) => {
      setAuth(data);
    }
  });
};

export const useRegisterMutation = () =>
  useMutation({
    mutationFn: async (payload: RegisterInput) => {
      return api.post<User>("/auth/register", payload);
    }
  });

