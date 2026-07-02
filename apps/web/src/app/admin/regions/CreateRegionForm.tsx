"use client";

import React, { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardContent, Input } from "@birdsim/ui";
import { createRegion } from "../../actions/admin";

export function CreateRegionForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !slug) {
      alert("Name and Slug are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await createRegion({
        name,
        slug,
        description,
        isActive,
      });

      if (res?.error) {
        alert(res.error);
      } else {
        alert("Region created successfully!");
        setName("");
        setSlug("");
        setDescription("");
        setIsOpen(false);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit region creation");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-md transition-all shadow-lg"
      >
        + Add New Region
      </Button>
    );
  }

  return (
    <Card className="border-slate-800 bg-slate-900 text-slate-100 max-w-xl">
      <CardHeader className="flex flex-row justify-between items-center pb-4">
        <CardTitle className="text-lg font-bold text-white">Create New Region</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          Cancel
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Region Name*</label>
              <Input
                placeholder="e.g. Europe"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">URL Slug*</label>
              <Input
                placeholder="e.g. europe"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Description</label>
              <Input
                placeholder="Brief description of coverage area"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2 mt-4 pt-1">
              <input
                id="isActive"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 bg-slate-950 border-slate-850 rounded text-blue-600 focus:ring-0"
              />
              <label htmlFor="isActive" className="text-xs font-semibold text-slate-300 uppercase cursor-pointer">
                Mark Region as Active
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-md transition-all shadow-md shadow-blue-900/30"
          >
            {loading ? "Creating..." : "Create Region"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
