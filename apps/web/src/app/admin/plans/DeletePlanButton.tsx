"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { deletePlan } from "../../actions/admin";

interface DeletePlanButtonProps {
  planId: string;
}

export function DeletePlanButton({ planId }: DeletePlanButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this eSIM plan?")) {
      return;
    }

    setLoading(true);
    try {
      const res = await deletePlan(planId);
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
      variant="destructive"
      disabled={loading}
      onClick={handleDelete}
      className="h-8 text-xs font-semibold px-3"
    >
      {loading ? "Deleting..." : "Delete"}
    </Button>
  );
}
