"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { toggleSuspendUser } from "../../actions/admin";

interface SuspendButtonProps {
  userId: string;
  isSuspended: boolean;
}

export function SuspendButton({ userId, isSuspended }: SuspendButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (!confirm(`Are you sure you want to ${isSuspended ? "unsuspend" : "suspend"} this user?`)) {
      return;
    }

    setLoading(true);
    try {
      const res = await toggleSuspendUser(userId);
      if (res?.error) {
        alert(res.error);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant={isSuspended ? "outline" : "destructive"}
      disabled={loading}
      onClick={handleToggle}
      className="h-8 text-xs font-semibold px-3"
    >
      {loading ? "Updating..." : isSuspended ? "Unsuspend" : "Suspend"}
    </Button>
  );
}
