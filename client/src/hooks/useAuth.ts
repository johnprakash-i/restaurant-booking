import { useAuthStore } from "../store/auth.store";

export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setAuth = useAuthStore((state) => state.setAuth);

  const isAuthenticated = Boolean(accessToken && user);

  return {
    user,
    accessToken,
    setAuth,
    clearAuth,
    isAuthenticated
  };
};

