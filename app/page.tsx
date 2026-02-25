"use client";
import { useAuth } from "@/components/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (!user.onboarding_completed) { router.replace("/onboarding"); return; }
    const defaultView = localStorage.getItem("taskflow-default-view") || "/dashboard";
    router.replace(defaultView);
  }, [user, loading, router]);
  return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;
}
