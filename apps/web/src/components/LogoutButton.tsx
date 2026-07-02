"use client";

import { signOut } from "next-auth/react";
import { Button, cn } from "@birdsim/ui";
import { LogOut } from "lucide-react";

interface LogoutButtonProps {
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export function LogoutButton({ className, variant = "ghost", size = "sm" }: LogoutButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => signOut({ callbackUrl: "/" })}
      className={cn("w-full justify-start text-xs text-slate-400 hover:text-white hover:bg-white/5 gap-2 rounded-xl", className)}
    >
      <LogOut className="h-3.5 w-3.5" />
      Log Out
    </Button>
  );
}

export default LogoutButton;
