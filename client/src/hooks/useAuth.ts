import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { GuestAuth, type GuestUser } from "@/lib/guestAuth";
import { useState, useEffect } from "react";

export interface AuthUser {
  id: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  isPremium?: boolean;
  isGuest?: boolean;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [guestUser, setGuestUser] = useState<GuestUser | null>(() => GuestAuth.getSession());

  // Re-check guest session on storage changes (e.g. after signing out)
  useEffect(() => {
    const handler = () => setGuestUser(GuestAuth.getSession());
    window.addEventListener("storage", handler);
    window.addEventListener("guest-auth-change", handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener("guest-auth-change", handler);
    };
  }, []);

  const { data: serverUser, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    enabled: !guestUser,
  });

  if (guestUser) {
    return {
      user: guestUser as AuthUser,
      isLoading: false,
      isAuthenticated: true,
      isGuest: true,
      signOutGuest: () => {
        GuestAuth.signOut();
        setGuestUser(null);
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        window.dispatchEvent(new Event("guest-auth-change"));
      },
    };
  }

  return {
    user: (serverUser as AuthUser) ?? null,
    isLoading,
    isAuthenticated: !!serverUser,
    isGuest: false,
    signOutGuest: undefined,
  };
}
