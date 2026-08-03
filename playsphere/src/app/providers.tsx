"use client";

import { ReactNode, useEffect } from "react";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { usePathname } from "next/navigation";

function AuthInitializer({ children }: { children: ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem("playsphere_token");
        if (token) {
          const res = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user, token);
          } else {
            localStorage.removeItem("playsphere_token");
            setUser(null, null);
          }
        } else {
          setUser(null, null);
        }
      } catch {
        setUser(null, null);
      }
    };
    initAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <ThemeProvider>
      <AuthInitializer>
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        {!isAuthPage && <Footer />}
        <Toaster
          position="top-right"
          toastOptions={{
            className: "border border-zinc-200 dark:border-zinc-700 shadow-xl",
            duration: 4000,
          }}
        />
      </AuthInitializer>
    </ThemeProvider>
  );
}
