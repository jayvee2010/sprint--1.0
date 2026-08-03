"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Flame,
  Award,
  Zap,
  Activity,
  Calendar,
  ChevronRight,
  TrendingUp,
  Target,
  QrCode,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { QRCodeSVG } from "qrcode.react";

export default function PlayerDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [activeQr, setActiveQr] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch bookings
        const bookRes = await fetch("/api/bookings");
        const bookData = await bookRes.json();
        if (bookData.success) {
          setBookings(bookData.data || []);
        }

        // Fetch rewards (which returns points and coupons)
        const rewRes = await fetch("/api/rewards");
        const rewData = await rewRes.json();

        // Fetch AI performance insights
        const aiRes = await fetch("/api/ai/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "player_insights" }),
        });
        const aiData = await aiRes.json();
        if (aiData.success) {
          setAiInsight(aiData.data.summary);
        }

        // Fetch stats from local mockDb fallback values
        setStats({
          level: 12,
          streak: 5,
          totalMatches: 48 + (bookData.data?.length || 0),
          winRate: "66.7%",
          rewardsPoints: rewData.success ? rewData.data.points : 850,
          healthPoints: 2400,
        });

        // Set default achievements
        setAchievements([
          { name: "Unstoppable", desc: "Won 5 matches in a row", icon: Trophy, tier: "Gold" },
          { name: "Early Bird", desc: "Played a match before 7 AM", icon: Flame, tier: "Bronze" },
          { name: "Fitness Guru", desc: "Synced Google Fit for 4 weeks", icon: Activity, tier: "Silver" },
        ]);
      } catch {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "User cancelled from dashboard" }),
      });
      const data = await res.json();
      if (data.success) {
        setBookings(bookings.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b)));
        toast.success("Booking cancelled and refunded to wallet! 💸");
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast.error(err.message || "Cancellation failed");
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <Badge variant="primary" className="mb-2">Player Dashboard</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight">
              Welcome back, <span className="gradient-text">{user?.displayName || "Rahul Sharma"}</span>
            </h1>
            <p className="text-zinc-400 mt-1">Here is your current sports identity standing and bookings.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/player/fitness">
              <Button variant="outline" className="border-zinc-800 text-zinc-300 hover:bg-zinc-900">
                <Activity className="h-4 w-4 mr-2 text-emerald-500" />
                Fitness Logs
              </Button>
            </Link>
            <Link href="/player/identity">
              <Button className="gap-2">
                Sports Identity Hub
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { label: "Player Level", value: stats?.level || "12", icon: Trophy, color: "text-yellow-500" },
            { label: "Weekly Streak", value: `${stats?.streak || "5"}w`, icon: Flame, color: "text-orange-500" },
            { label: "Matches Played", value: stats?.totalMatches || "48", icon: Target, color: "text-blue-500" },
            { label: "Win Rate", value: stats?.winRate || "66.7%", icon: TrendingUp, color: "text-emerald-500" },
            { label: "Reward Points", value: `${stats?.rewardsPoints || "850"} pts`, icon: Award, color: "text-purple-500" },
            { label: "Health Points", value: `${stats?.healthPoints || "2400"} hp`, icon: Zap, color: "text-cyan-500" },
          ].map((item) => (
            <Card key={item.label} className="p-4 border-zinc-900 bg-zinc-900/10 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">{item.label}</span>
                <item.icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <div className="text-2xl font-black mt-2">{item.value}</div>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Column: Bookings Feed */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-500" />
              Active Bookings
            </h3>

            <div className="space-y-4">
              {loading ? (
                [1, 2].map((i) => (
                  <div key={i} className="h-32 rounded-2xl bg-zinc-900 animate-pulse" />
                ))
              ) : bookings.length === 0 ? (
                <Card className="p-8 text-center border-dashed border-zinc-800 bg-transparent">
                  <Calendar className="h-10 w-10 mx-auto text-zinc-700 mb-3" />
                  <h4 className="font-bold text-zinc-400">No active bookings</h4>
                  <p className="text-xs text-zinc-500 mt-1 mb-4">Discover premium venues and book your next game today.</p>
                  <Link href="/venues">
                    <Button size="sm">Browse Arenas</Button>
                  </Link>
                </Card>
              ) : (
                bookings.map((booking) => (
                  <Card key={booking.id} className="p-5 border-zinc-900 bg-zinc-900/10 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-extrabold text-zinc-200">{booking.venue.name}</h4>
                          <Badge variant={booking.status === "CANCELLED" ? "danger" : "primary"}>
                            {booking.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">{booking.venue.location}</p>
                      </div>

                      <div className="flex gap-4 text-xs text-zinc-400">
                        <div>
                          <span className="text-[10px] text-zinc-500 block">Court</span>
                          <span className="font-semibold text-zinc-300">{booking.court.name}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-500 block">Timing</span>
                          <span className="font-semibold text-zinc-300">
                            {new Date(booking.date).toLocaleDateString()} · {booking.startTime}-{booking.endTime}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col justify-end items-end gap-2">
                      {booking.status !== "CANCELLED" ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-zinc-800 text-zinc-300 hover:bg-zinc-900 w-full sm:w-auto"
                            onClick={() => setActiveQr(booking.qrCodeData || `VERIFY-${booking.id}`)}
                          >
                            <QrCode className="h-4 w-4 mr-2" />
                            Show QR
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:bg-red-950/20 w-full sm:w-auto"
                            onClick={() => handleCancelBooking(booking.id)}
                          >
                            Cancel Game
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-zinc-600 italic">Cancelled & Refunded</span>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Achievements & AI Insights */}
          <div className="lg:col-span-1 space-y-6">
            {/* AI Insights Card */}
            <Card className="p-5 border-emerald-950/40 bg-gradient-to-br from-emerald-950/15 via-zinc-950 to-zinc-950 space-y-3 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
              <h3 className="font-extrabold text-sm flex items-center gap-1.5 text-emerald-400">
                <Sparkles className="h-4 w-4" />
                AI Coach Insights
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {aiInsight || "Analyzing your playing habits to provide optimized coaching tips..."}
              </p>
            </Card>

            {/* Achievements List */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Award className="h-5 w-5 text-zinc-500" />
                Recent Badges
              </h3>
              <Card className="p-4 border-zinc-900 bg-zinc-900/10 space-y-3">
                {achievements.map((item) => (
                  <div key={item.name} className="flex gap-3 border-b border-zinc-900 pb-2.5 last:border-0 last:pb-0">
                    <div className="h-9 w-9 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 flex-shrink-0">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-zinc-200">{item.name}</span>
                        <Badge variant="secondary" className="text-[8px] px-1.5 py-0 border-zinc-800 text-zinc-500">
                          {item.tier}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Dialog Modal */}
      <AnimatePresence>
        {activeQr && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-xs text-center space-y-4 shadow-2xl relative"
            >
              <button
                onClick={() => setActiveQr(null)}
                className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-300 text-xs font-bold"
              >
                Close
              </button>
              <h4 className="font-extrabold text-sm text-zinc-200">Booking Check-In QR</h4>
              <div className="bg-white p-4 rounded-2xl inline-block shadow-inner">
                <QRCodeSVG value={activeQr} size={160} level="M" />
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                Scan this code at the turf reception counter to verify entry and check-in.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
