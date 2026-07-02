"use client";

import React, { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardContent, Input } from "@birdsim/ui";
import { createCountry } from "../../actions/admin";

export function CreateCountryForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [isoCode, setIsoCode] = useState("");
  const [slug, setSlug] = useState("");
  const [flag, setFlag] = useState("");
  const [description, setDescription] = useState("");
  const [heroImage, setHeroImage] = useState("");
  const [isActive, setIsActive] = useState(true);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    // Try to auto-guess ISO code if 2 letters
    if (val.length === 2) {
      setIsoCode(val.toUpperCase());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !isoCode || !slug) {
      alert("Name, ISO Code, and Slug are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await createCountry({
        name,
        isoCode: isoCode.toUpperCase(),
        slug,
        flag,
        description,
        heroImage,
        isActive,
      });

      if (res?.error) {
        alert(res.error);
      } else {
        alert("Country created successfully!");
        setName("");
        setIsoCode("");
        setSlug("");
        setFlag("");
        setDescription("");
        setHeroImage("");
        setIsOpen(false);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit country creation");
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
        + Add New Country
      </Button>
    );
  }

  return (
    <Card className="border-slate-800 bg-slate-900 text-slate-100 max-w-xl">
      <CardHeader className="flex flex-row justify-between items-center pb-4">
        <CardTitle className="text-lg font-bold text-white">Create New Country</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          Cancel
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 col-span-2">
              <label className="text-xs font-semibold text-slate-350 uppercase">Country Name*</label>
              <Input
                placeholder="e.g. Germany"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">ISO Code (2-char)*</label>
              <Input
                placeholder="e.g. DE"
                maxLength={2}
                value={isoCode}
                onChange={(e) => setIsoCode(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">URL Slug*</label>
              <Input
                placeholder="e.g. germany"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Flag Emoji</label>
              <Input
                placeholder="e.g. 🇩🇪"
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-355 uppercase">Hero Image URL</label>
              <Input
                placeholder="e.g. /images/flags/de.jpg"
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1 col-span-2">
              <label className="text-xs font-semibold text-slate-355 uppercase">Description</label>
              <Input
                placeholder="Brief description of coverage or carrier partners"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2 mt-4 pt-1 col-span-2">
              <input
                id="isActive"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 bg-slate-950 border-slate-850 rounded text-blue-600 focus:ring-0"
              />
              <label htmlFor="isActive" className="text-xs font-semibold text-slate-300 uppercase cursor-pointer">
                Mark Country as Active
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-md transition-all shadow-md shadow-blue-900/30"
          >
            {loading ? "Creating..." : "Create Country"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
