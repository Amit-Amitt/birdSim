"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { updatePlan } from "../../actions/admin";

interface TogglePlanButtonProps {
  planId: string;
  isActive: boolean;
}

export function TogglePlanButton({ planId, isActive }: TogglePlanButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      const res = await updatePlan(planId, { isActive: !isActive });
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
      variant="outline"
      disabled={loading}
      onClick={handleToggle}
      className={`h-8 text-xs font-semibold px-3 ${
        isActive
          ? "border-amber-500/20 hover:border-amber-500 bg-amber-500/10 text-amber-400"
          : "border-emerald-500/20 hover:border-emerald-500 bg-emerald-500/10 text-emerald-400"
      }`}
    >
      {loading ? "Updating..." : isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}
