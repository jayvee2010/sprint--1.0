"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Trophy,
  DollarSign,
  ShieldCheck,
  Plus,
  Trash,
  AlertTriangle,
  Flag,
  Calendar,
  Layers,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // Moderation items
  const [flags, setFlags] = useState([
    { id: 1, type: "Comment", user: "Vikram Rao", reason: "Spamming link in Football Community", content: "Check my betting tips here: bet.link" },
    { id: 2, type: "Review", user: "Unknown", reason: "Inappropriate language", content: "Greenfield has the worst lighting I will never play there again, staff are total losers!" },
  ]);

  // Active Promo Coupons
  const [coupons, setCoupons] = useState([
    { code: "TURF100", value: "₹100 Off", desc: "Valid on bookings > ₹500" },
    { code: "TURF250", value: "₹250 Off", desc: "Valid on bookings > ₹1000" },
  ]);

  const [newCoupon, setNewCoupon] = useState({ code: "", value: "", desc: "" });

  const handleResolveFlag = (id: number) => {
    setFlags(flags.filter((f) => f.id !== id));
    toast.success("Flag resolved! Item deleted or approved.");
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;

    setCoupons([...coupons, newCoupon]);
    setNewCoupon({ code: "", value: "", desc: "" });
    toast.success("Promo coupon created successfully! 🎫");
  };

  const handleDeleteCoupon = (code: string) => {
    setCoupons(coupons.filter((c) => c.code !== code));
    toast.success("Coupon disabled.");
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Welcome Header */}
        <div>
          <Badge variant="primary" className="mb-2">Admin Dashboard</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">PlaySphere Master Console</h1>
          <p className="text-zinc-400 mt-1">Global settings, user verification, coupon creations, and moderation logs.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-b border-zinc-900 pb-3">
          {["overview", "moderation", "coupons"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? "bg-emerald-950 text-emerald-400 border border-emerald-900"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {[
                { label: "Active Players", value: "1,240 users", icon: Users, color: "text-blue-500" },
                { label: "Registered Turfs", value: "18 Venues", icon: Trophy, color: "text-yellow-500" },
                { label: "Gross Platform Revenue", value: "₹2.4 Lakhs", icon: DollarSign, color: "text-emerald-500" },
                { label: "Active Communities", value: "14 Forums", icon: Layers, color: "text-purple-500" },
              ].map((item) => (
                <Card key={item.label} className="p-5 border-zinc-900 bg-zinc-900/10">
                  <div className="flex justify-between items-start text-xs text-zinc-500 font-bold uppercase">
                    <span>{item.label}</span>
                    <item.icon className={`h-4 w-4 ${item.color}`} />
                  </div>
                  <div className="text-2xl font-black mt-3">{item.value}</div>
                </Card>
              ))}
            </motion.div>
          )}

          {activeTab === "moderation" && (
            <motion.div
              key="moderation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Flag className="h-5 w-5 text-rose-500" />
                Moderation Queue
              </h3>

              <div className="space-y-3">
                {flags.length === 0 ? (
                  <p className="text-xs text-zinc-600 text-center py-6">All flags resolved!</p>
                ) : (
                  flags.map((item) => (
                    <Card key={item.id} className="p-5 border-zinc-900 bg-zinc-900/10 flex justify-between items-start gap-4">
                      <div className="space-y-2 text-xs">
                        <div className="flex gap-2 items-center">
                          <span className="font-bold text-zinc-200">{item.user}</span>
                          <span className="text-[10px] text-zinc-500">({item.type})</span>
                        </div>
                        <div className="text-[10px] text-rose-500 font-bold flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" /> Flag: {item.reason}
                        </div>
                        <p className="text-zinc-400 italic mt-1 leading-relaxed">&ldquo;{item.content}&rdquo;</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="text-rose-500 hover:bg-rose-950/20" onClick={() => handleResolveFlag(item.id)}>
                          Remove
                        </Button>
                        <Button variant="outline" size="sm" className="border-zinc-800 text-zinc-400 hover:text-zinc-200" onClick={() => handleResolveFlag(item.id)}>
                          Approve
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "coupons" && (
            <motion.div
              key="coupons"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="grid md:grid-cols-3 gap-8"
            >
              {/* Add form */}
              <div className="md:col-span-1">
                <Card className="p-5 border-zinc-900 bg-zinc-900/10 space-y-4">
                  <h4 className="font-bold text-sm text-zinc-200">Create Promo Code</h4>
                  <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold block mb-1">Coupon Code</label>
                      <input
                        type="text"
                        placeholder="e.g. SUMMER50"
                        value={newCoupon.code}
                        onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                        className="w-full h-9 px-3 rounded-xl border border-zinc-900 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold block mb-1">Discount Value</label>
                      <input
                        type="text"
                        placeholder="e.g. ₹100 Off"
                        value={newCoupon.value}
                        onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl border border-zinc-900 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold block mb-1">Description</label>
                      <input
                        type="text"
                        placeholder="e.g. Off on bookings > 500"
                        value={newCoupon.desc}
                        onChange={(e) => setNewCoupon({ ...newCoupon, desc: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl border border-zinc-900 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <Button type="submit" className="w-full mt-2">Create Coupon</Button>
                  </form>
                </Card>
              </div>

              {/* Coupons list */}
              <div className="md:col-span-2 space-y-3">
                <h4 className="font-bold text-sm text-zinc-200">Active Coupons</h4>
                {coupons.map((c) => (
                  <Card key={c.code} className="p-4 border-zinc-900 bg-zinc-900/10 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-emerald-400 text-sm">{c.code}</span>
                      <p className="text-zinc-500 mt-0.5">{c.value} · {c.desc}</p>
                    </div>
                    <button onClick={() => handleDeleteCoupon(c.code)} className="text-zinc-500 hover:text-red-500 transition-colors">
                      <Trash className="h-4 w-4" />
                    </button>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
