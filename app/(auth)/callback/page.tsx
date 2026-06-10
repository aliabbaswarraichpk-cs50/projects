"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    console.log("URL:", window.location.href);
    console.log("SEARCH:", window.location.search);
    console.log("HASH:", window.location.hash);

    const supabase = createClient();
    const hash = window.location.hash.slice(1);
    const hashParams = new URLSearchParams(hash);
    const searchParams = new URLSearchParams(window.location.search);

    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") || hashParams.get("type");
    const error = searchParams.get("error") || hashParams.get("error");
    const accessToken = hashParams.get("access_token");
    const refreshToken = hashParams.get("refresh_token");

    if (error) {
      router.replace(`/login?error=${error}`);
      return;
    }

    // PKCE flow
    if (tokenHash && type === "recovery") {
      supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
        .then(({ error }) => {
          if (error) router.replace(`/login?error=${error.message}`);
          else router.replace("/reset-password");
        });
      return;
    }

    // Implicit flow
    if (type === "recovery" && accessToken) {
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken || "",
      }).then(() => router.replace("/reset-password"));
      return;
    }

    router.replace("/login");
  }, [router]);

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <p style={{ color: "#1a3c6e", fontSize: "18px", fontWeight: 600 }}>Redirecting...</p>
    </div>
  );
}