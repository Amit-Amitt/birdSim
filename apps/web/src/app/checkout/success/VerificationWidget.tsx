"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, QrCode, Mail, Smartphone, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@birdsim/ui";

interface VerificationWidgetProps {
  orderId: string;
}

export function VerificationWidget({ orderId }: VerificationWidgetProps) {
  const [status, setStatus] = useState<"verifying" | "success" | "timeout" | "error">("verifying");
  const [eSimData, setESimData] = useState<{
    iccid: string;
    qrCodeUrl: string | null;
    activationCode: string | null;
  } | null>(null);

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 25; // 50 seconds max polling

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/checkout/status?orderId=${orderId}`);
        if (!res.ok) {
          throw new Error("Failed to fetch order status");
        }

        const data = await res.json();
        if (data.verified && data.eSim) {
          setESimData(data.eSim);
          setStatus("success");
          return true; // Stop interval
        }
      } catch (err) {
        console.error(err);
      }
      return false;
    };

    // Initial check immediately
    checkStatus();

    const interval = setInterval(async () => {
      attempts++;
      const isDone = await checkStatus();
      if (isDone) {
        clearInterval(interval);
      } else if (attempts >= maxAttempts) {
        setStatus("timeout");
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [orderId]);

  if (status === "verifying") {
    return (
      <div className="border border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-950/60 space-y-4 shadow-xl">
        <Loader2 className="h-8 w-8 text-violet-400 animate-spin" />
        <div className="text-center space-y-1.5">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Verifying payment with Razorpay</h4>
          <p className="text-xs text-slate-400 max-w-xs">
            We are confirming your payment and provisioning your eSIM profile. This takes a moment...
          </p>
        </div>
      </div>
    );
  }

  if (status === "timeout" || status === "error") {
    return (
      <div className="border border-amber-500/20 rounded-2xl p-8 flex flex-col items-center justify-center bg-amber-500/5 space-y-4 shadow-xl text-center">
        <AlertCircle className="h-8 w-8 text-amber-400" />
        <div className="space-y-1.5">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Verification is taking longer than expected</h4>
          <p className="text-xs text-slate-400 max-w-sm">
            Payment authorization is still pending on Razorpay. Your eSIM profile will still install automatically once payment completes.
          </p>
        </div>
        <Button
          onClick={() => window.location.reload()}
          className="bg-amber-600 hover:bg-amber-550 text-white text-xs font-semibold py-1.5 px-4 rounded-lg"
        >
          Check Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Badge */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
          <CheckCircle2 className="h-4.5 w-4.5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Payment Verified</h4>
          <p className="text-[11px] text-slate-400">
            eSIM profile successfully registered and ready for installation.
          </p>
        </div>
      </div>

      {/* Provisioning Instructions */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          How to install your eSIM
        </h3>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/5 bg-slate-900/40 p-4 flex gap-3">
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Email Delivery</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                We sent your installation QR code and credentials to your registered email address.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-slate-900/40 p-4 flex gap-3">
            <div className="h-8 w-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Dashboard Access</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                You can review, manage, and install all purchased profiles in your personal workspace.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Real QR Scan box */}
      <div className="border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-950/60 space-y-4 shadow-inner text-center">
        {eSimData?.qrCodeUrl ? (
          <>
            <div className="p-3 bg-white rounded-xl shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={eSimData.qrCodeUrl}
                alt="eSIM Provision QR Code"
                className="h-32 w-32 object-contain"
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-350">
                Open your device cellular settings and scan the QR code to install your eSIM.
              </p>
              {eSimData.activationCode && (
                <div className="pt-2">
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Manual Activation Code</p>
                  <code className="text-[10px] select-all bg-slate-900 px-2 py-1 rounded border border-white/5 text-violet-300 break-all max-w-xs block mx-auto mt-1">
                    {eSimData.activationCode}
                  </code>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <QrCode className="h-24 w-24 text-slate-650" />
            <p className="text-xs text-slate-400 max-w-xs">
              Open your phone cellular settings and scan this code to begin instant activation.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
