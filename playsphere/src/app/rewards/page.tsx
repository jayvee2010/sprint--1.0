"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Zap, Gift, Sparkles, Check, Clock, ArrowRight, ShieldCheck, Ticket } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

export default function RewardsPage() {
  const { user } = useAuthStore();
  const [points, setPoints] = useState(850);
  const [history, setHistory] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState<string | null>(null);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const res = await fetch("/api/rewards");
        const data = await res.json();
        if (data.success) {
          setPoints(data.data.points);
          setHistory(data.data.history || []);
          setCoupons(data.data.coupons || []);
        }
      } catch {
        toast.error("Failed to load rewards shop");
      } finally {
        setLoading(false);
      }
    };
    fetchRewards();
  }, []);

  const handleRedeem = async (couponCode: string, cost: number) => {
    if (points < cost) {
      toast.error("Insufficient reward points!");
      return;
    }

    setRedeeming(couponCode);
    try {
      const res = await fetch("/api/rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode, pointsCost: cost }),
      });
      const data = await res.json();

      if (data.success) {
        setPoints(points - cost);
        setHistory([data.data, ...history]);
        toast.success(`Coupon ${couponCode} redeemed successfully! check your dashboard. 🎫`);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast.error(err.message || "Redemption failed");
    } finally {
      setRedeeming(null);
    }
  };

  const shopCoupons = [
    { code: "TURF100", cost: 200, value: "₹100 Off", desc: "Valid on any booking above ₹500" },
    { code: "TURF250", cost: 450, value: "₹250 Off", desc: "Valid on any booking above ₹1000" },
    { code: "FREEPLAY", cost: 800, value: "₹500 Off", desc: "Valid on any weekend booking" },
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl">
        {/* Header Hero */}
        <div className="relative rounded-3xl bg-gradient-to-r from-emerald-900/40 via-zinc-900 to-zinc-900 p-8 border border-zinc-900 overflow-hidden mb-8">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <Badge variant="primary" className="bg-emerald-950 text-emerald-400 border-emerald-800">
                PlaySphere Rewards
              </Badge>
              <h1 className="text-3xl font-black">Your Reward Wallet</h1>
              <p className="text-sm text-zinc-400 max-w-md">
                Play games, sync your workouts, and write reviews to earn points. Redeem them for discount tickets!
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 animate-bounce">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs text-zinc-500 block">Available Points</span>
                <span className="text-3xl font-black text-white">{points} pts</span>
              </div>
            </div>
          </div>

          {/* Glowing orbs */}
          <div className="absolute right-0 top-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Columns: Coupons Shop */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Ticket className="h-5 w-5 text-emerald-500" />
              Available Vouchers
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              {shopCoupons.map((coupon) => (
                <Card key={coupon.code} className="p-5 border-zinc-900 bg-zinc-900/10 hover:border-zinc-800 transition-all flex flex-col justify-between h-48">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-2xl font-black text-emerald-400">{coupon.value}</span>
                      <Badge variant="secondary" className="text-[10px] text-zinc-500 border-zinc-800">
                        {coupon.cost} pts
                      </Badge>
                    </div>
                    <h4 className="text-sm font-bold text-zinc-200">{coupon.code}</h4>
                    <p className="text-xs text-zinc-500 mt-1">{coupon.desc}</p>
                  </div>

                  <Button
                    onClick={() => handleRedeem(coupon.code, coupon.cost)}
                    disabled={points < coupon.cost || redeeming === coupon.code}
                    className="w-full mt-4 text-xs font-semibold"
                    size="sm"
                  >
                    {redeeming === coupon.code ? "Redeeming..." : points >= coupon.cost ? "Redeem Voucher" : "Insufficient Points"}
                  </Button>
                </Card>
              ))}
            </div>
          </div>

          {/* Right Column: Points Ledger */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Clock className="h-5 w-5 text-zinc-500" />
              Points Log
            </h3>

            <Card className="p-4 border-zinc-900 bg-zinc-900/20 max-h-96 overflow-y-auto space-y-3">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-zinc-900 animate-pulse" />
                ))
              ) : history.length === 0 ? (
                <p className="text-center text-xs text-zinc-600 py-6">No points transaction logs found.</p>
              ) : (
                history.map((tx) => (
                  <div key={tx.id} className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2">
                    <div>
                      <span className="font-bold text-zinc-300 block uppercase">{tx.reason}</span>
                      <span className="text-[10px] text-zinc-500">{new Date(tx.createdAt).toLocaleDateString()}</span>
                    </div>
                    <span className={`font-black ${tx.points > 0 ? "text-emerald-400" : "text-rose-500"}`}>
                      {tx.points > 0 ? `+${tx.points}` : tx.points}
                    </span>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
