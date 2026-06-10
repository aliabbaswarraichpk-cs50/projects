"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

export function useAuth(requiredRole?: string) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // On refresh → sessionStorage is cleared → logout
    const isAuthenticated = sessionStorage.getItem("authenticated");
    
    if (!isAuthenticated) {
      signOutAndRedirect();
      return;
    }

    checkAuth();

    // Auto logout after 15 minutes
    const timer = setTimeout(() => {
      signOutAndRedirect();
    }, TIMEOUT_MS);

    // Listen for auth changes
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          sessionStorage.removeItem("authenticated");
          router.replace("/login");
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const signOutAndRedirect = async () => {
    const supabase = createClient();
    sessionStorage.removeItem("authenticated");
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const checkAuth = async () => {
    try {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        signOutAndRedirect();
        return;
      }

      if (requiredRole) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (!profile || profile.role !== requiredRole) {
          signOutAndRedirect();
          return;
        }
      }

      setUser(user);
      setLoading(false);
    } catch {
      signOutAndRedirect();
    }
  };

  return { user, loading };
}