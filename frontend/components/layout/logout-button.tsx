"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    if (!response.ok) {
      toast.error("Unable to end your session right now.");
      return;
    }

    toast.success("Signed out.");
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <Button variant="ghost" className="justify-start" onClick={handleLogout}>
      <LogOut className="h-4 w-4" />
      Logout
    </Button>
  );
}
