"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { deleteRegion } from "../../actions/admin";

interface DeleteRegionButtonProps {
  regionId: string;
}

export function DeleteRegionButton({ regionId }: DeleteRegionButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this region? This will affect its plans.")) {
      return;
    }

    setLoading(true);
    try {
      const res = await deleteRegion(regionId);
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
