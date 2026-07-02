"use client";

import React, { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardContent, Input } from "@birdsim/ui";
import { createPlan } from "../../actions/admin";

interface CountryOption {
  id: string;
  name: string;
}

interface RegionOption {
  id: string;
  name: string;
}

interface CreatePlanFormProps {
  countries: CountryOption[];
  regions: RegionOption[];
}

export function CreatePlanForm({ countries, regions }: CreatePlanFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [dataAmountGb, setDataAmountGb] = useState("");
  const [validityDays, setValidityDays] = useState("");
  const [priceUsd, setPriceUsd] = useState("");
  const [planType, setPlanType] = useState("COUNTRY");
  const [countryId, setCountryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [networkType, setNetworkType] = useState("5G/4G");
  const [providerId, setProviderId] = useState("esim-go");
  const [isPopular, setIsPopular] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !slug || !dataAmountGb || !validityDays || !priceUsd) {
      alert("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await createPlan({
        name,
        slug,
        description,
        dataAmount: Math.round(Number(dataAmountGb) * 1024), // GB to MB
        validityDays: parseInt(validityDays, 10),
        price: Math.round(Number(priceUsd) * 100), // USD to cents
        currency: "USD",
        providerId,
        countryId: planType === "COUNTRY" ? countryId || undefined : undefined,
        regionId: planType === "REGION" ? regionId || undefined : undefined,
        planType,
        networkType,
        activationType: "INSTANT",
        isPopular,
        isFeatured,
      });

      if (res?.error) {
        alert(res.error);
      } else {
        alert("Plan created successfully!");
        setName("");
        setSlug("");
        setDescription("");
        setDataAmountGb("");
        setValidityDays("");
        setPriceUsd("");
        setCountryId("");
        setRegionId("");
        setIsOpen(false);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit plan creation");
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
        + Add New Plan
      </Button>
    );
  }

  return (
    <Card className="border-slate-800 bg-slate-900 text-slate-100 max-w-2xl">
      <CardHeader className="flex flex-row justify-between items-center pb-4">
        <CardTitle className="text-lg font-bold text-white">Create New eSIM Plan</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          Cancel
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Plan Name*</label>
              <Input
                placeholder="e.g. Japan Starter 1GB"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">URL Slug*</label>
              <Input
                placeholder="e.g. japan-starter-1gb"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1 col-span-2">
              <label className="text-xs font-semibold text-slate-355 uppercase font-medium">Description</label>
              <Input
                placeholder="Short descriptive summary of the eSIM coverage"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Data Size (GB)*</label>
              <Input
                type="number"
                step="any"
                placeholder="e.g. 5"
                value={dataAmountGb}
                onChange={(e) => setDataAmountGb(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-355 uppercase">Validity Days*</label>
              <Input
                type="number"
                placeholder="e.g. 7"
                value={validityDays}
                onChange={(e) => setValidityDays(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Price (USD)*</label>
              <Input
                type="number"
                step="0.01"
                placeholder="e.g. 4.90"
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Plan Coverage Type*</label>
              <select
                value={planType}
                onChange={(e) => setPlanType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:outline-none"
              >
                <option value="COUNTRY">Country specific</option>
                <option value="REGION">Regional zone</option>
              </select>
            </div>

            {planType === "COUNTRY" ? (
              <div className="space-y-1 col-span-2">
                <label className="text-xs font-semibold text-slate-350 uppercase">Target Country</label>
                <select
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:outline-none"
                >
                  <option value="">Select country...</option>
                  {countries.map((c) => (
                    <option value={c.id} key={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1 col-span-2">
                <label className="text-xs font-semibold text-slate-350 uppercase">Target Region</label>
                <select
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:outline-none"
                >
                  <option value="">Select region...</option>
                  {regions.map((r) => (
                    <option value={r.id} key={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Network Type</label>
              <Input
                placeholder="e.g. 5G/4G LTE"
                value={networkType}
                onChange={(e) => setNetworkType(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-350 uppercase">Provider API ID</label>
              <Input
                placeholder="e.g. esim-go"
                value={providerId}
                onChange={(e) => setProviderId(e.target.value)}
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2 mt-4 pt-1">
              <input
                id="isPopular"
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="h-4 w-4 bg-slate-950 border-slate-850 rounded text-blue-600 focus:ring-0"
              />
              <label htmlFor="isPopular" className="text-xs font-semibold text-slate-300 uppercase cursor-pointer">
                Mark as Popular
              </label>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-1">
              <input
                id="isFeatured"
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 bg-slate-950 border-slate-850 rounded text-blue-600 focus:ring-0"
              />
              <label htmlFor="isFeatured" className="text-xs font-semibold text-slate-300 uppercase cursor-pointer">
                Mark as Featured
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-md transition-all shadow-md shadow-blue-900/30"
          >
            {loading ? "Creating plan..." : "Create eSIM Plan"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
