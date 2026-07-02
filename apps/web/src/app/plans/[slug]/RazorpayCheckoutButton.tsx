"use client";

import React, { useState } from "react";
import { Button } from "@birdsim/ui";
import { Loader2, CreditCard, ShieldCheck, X } from "lucide-react";

interface RazorpayCheckoutButtonProps {
  planId: string;
  planName: string;
  formattedPrice: string;
  userEmail?: string | null;
  userName?: string | null;
}

export function RazorpayCheckoutButton({
  planId,
  planName,
  formattedPrice,
  userEmail,
  userName,
}: RazorpayCheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [showMockModal, setShowMockModal] = useState(false);
  const [mockData, setMockData] = useState<{
    orderId: string;
    razorpayOrderId: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      // 1. Create Order and Razorpay Order on server
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to initialize checkout session");
      }

      const data = await res.json();

      if (!data.success || !data.razorpayOrderId) {
        throw new Error(data.error || "Failed to obtain Razorpay order information");
      }

      // If server returned mock mode, trigger the mock sandbox modal instead of real SDK
      if (data.isMock) {
        setMockData({
          orderId: data.orderId,
          razorpayOrderId: data.razorpayOrderId,
        });
        setShowMockModal(true);
        setLoading(false);
        return;
      }

      // 2. Open Real Razorpay Checkout Modal
      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "BirdSIM",
        description: `eSIM Plan - ${planName}`,
        order_id: data.razorpayOrderId,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          setLoading(true);
          try {
            // 3. Verify Razorpay signature on server
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) {
              const verifyError = await verifyRes.json().catch(() => ({}));
              throw new Error(verifyError.error || "Payment verification failed");
            }

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              window.location.href = `/checkout/success?order_id=${data.orderId}`;
            } else {
              throw new Error("Payment verification unsuccessful");
            }
          } catch (verifyErr) {
            console.error("Payment verification error:", verifyErr);
            alert(verifyErr instanceof Error ? verifyErr.message : "Verification failed. Please contact support.");
            setLoading(false);
          }
        },
        prefill: {
          name: userName || undefined,
          email: userEmail || undefined,
        },
        theme: {
          color: "#6366f1", // violet accent
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const Razorpay = (window as any).Razorpay;
      if (!Razorpay) {
        throw new Error("Razorpay SDK failed to load. Please refresh the page.");
      }

      const rzp = new Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Checkout initialization error:", err);
      alert(err instanceof Error ? err.message : "An unexpected error occurred during checkout.");
      setLoading(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!mockData) return;
    setVerifying(true);
    try {
      const verifyRes = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: mockData.orderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          razorpayOrderId: mockData.razorpayOrderId,
          razorpaySignature: "mock_signature",
        }),
      });

      if (!verifyRes.ok) {
        const verifyError = await verifyRes.json().catch(() => ({}));
        throw new Error(verifyError.error || "Payment simulation verification failed");
      }

      const verifyData = await verifyRes.json();
      if (verifyData.success) {
        window.location.href = `/checkout/success?order_id=${mockData.orderId}`;
      } else {
        throw new Error("Payment verification unsuccessful");
      }
    } catch (verifyErr) {
      console.error("Payment simulation error:", verifyErr);
      alert(verifyErr instanceof Error ? verifyErr.message : "Simulation failed. Please try again.");
      setVerifying(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        disabled={loading}
        onClick={handleCheckout}
        className="w-full bg-[#0052CC] hover:bg-[#0052CC]/90 text-white font-semibold py-2.5 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Buy Now (${formattedPrice})`
        )}
      </Button>

      {showMockModal && mockData && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#090514] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Top accent bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500" />
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-violet-400" />
                  Razorpay Sandbox
                </h3>
                <p className="text-[10px] text-slate-400">BirdSIM Payment Gateway Simulation</p>
              </div>
              <button 
                onClick={() => { setShowMockModal(false); setMockData(null); }}
                className="text-slate-400 hover:text-white transition-colors"
                disabled={verifying}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-5 py-5 text-sm text-slate-200">
              <div className="rounded-2xl bg-white/5 border border-white/5 p-4 space-y-2">
                <div className="flex justify-between text-xs text-slate-450">
                  <span>Merchant:</span>
                  <span className="font-semibold text-white">BirdSIM Inc.</span>
                </div>
                <div className="flex justify-between text-xs text-slate-450">
                  <span>Plan:</span>
                  <span className="font-semibold text-white">{planName}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-450 font-mono">
                  <span>Order Reference:</span>
                  <span className="text-violet-300 font-semibold">{mockData.razorpayOrderId}</span>
                </div>
                <div className="border-t border-white/5 my-1.5" />
                <div className="flex justify-between font-extrabold text-white text-base">
                  <span>Amount Due:</span>
                  <span>{formattedPrice}</span>
                </div>
              </div>

              {/* Simulated Card Detail Fields */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Simulated Payment Method</label>
                <div className="relative rounded-2xl bg-slate-950 border border-white/5 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-indigo-400 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white font-mono">•••• •••• •••• 4111</p>
                      <p className="text-[10px] text-slate-500">Razorpay Test Card (Success)</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    Approved
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
              <Button
                onClick={handleSimulateSuccess}
                disabled={verifying}
                className="w-full bg-violet-600 hover:bg-violet-500 text-white font-semibold py-2.5 rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                {verifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying Payment...
                  </>
                ) : (
                  "Simulate Successful Payment"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => { setShowMockModal(false); setMockData(null); }}
                disabled={verifying}
                className="w-full border-white/5 bg-slate-950 text-slate-400 hover:text-white"
              >
                Decline & Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
