"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Clock,
  Sparkles,
  QrCode,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash,
  Send,
  MessageSquare,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function OwnerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [verificationToken, setVerificationToken] = useState("");
  const [verifiedBooking, setVerifiedBooking] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);

  // Dynamic Pricing Rules state
  const [pricingRules, setPricingRules] = useState([
    { id: 1, name: "Weekend Peak Surge", start: "17:00", end: "21:00", multiplier: "+40%", days: "Sat, Sun" },
    { id: 2, name: "Early Morning Discount", start: "06:00", end: "09:00", multiplier: "-20%", days: "Mon-Fri" },
  ]);

  // AI suggestions list
  const [aiSuggestions, setAiSuggestions] = useState([
    "Dynamic Pricing Suggestion: Raise Court 1 pricing on Saturdays 6-8 PM by ₹200 (demand is currently at 94%).",
    "Customer Retention Note: Rohan Mehta has booked Court 1 four weeks in a row. Consider sending an automated VIP discount code.",
  ]);

  // Customer Reviews state with AI integration
  const [reviews, setReviews] = useState([
    {
      id: "r1",
      player: "Rohan Mehta",
      content: "Amazing court, lights are super bright. Parking is very spacious too.",
      rating: 5,
      aiSummary: "Very satisfied with turf and parking facilities.",
      replied: false,
    },
    {
      id: "r2",
      player: "Priya Nair",
      content: "Washrooms were not clean and rackets rented were a bit old.",
      rating: 3,
      aiSummary: "Complaints about hygiene and old equipment.",
      replied: false,
    },
  ]);

  const [aiRewriting, setAiRewriting] = useState<string | null>(null);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  const handleVerifyQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationToken.trim()) return;

    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      // Simulate booking lookup
      if (verificationToken.includes("VERIFY-")) {
        setVerifiedBooking({
          bookingNumber: "BK-884029",
          player: "Rahul Sharma",
          sport: "Football (7v7)",
          timing: "Today, 6:00 PM - 7:00 PM",
          status: "CONFIRMED",
        });
        toast.success("Booking checked in successfully! Check details below.");
      } else {
        toast.error("Invalid check-in code format.");
        setVerifiedBooking(null);
      }
    }, 1000);
  };

  const handleImproveResponse = async (reviewId: string, text: string) => {
    setAiRewriting(reviewId);
    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rewrite_review", input: text }),
      });
      const data = await res.json();
      if (data.success) {
        setReplyInputs({ ...replyInputs, [reviewId]: data.data.rewritten });
        toast.success("Response professionally rewritten by AI! ✨");
      }
    } catch {
      toast.error("Failed to generate AI rewrite");
    } finally {
      setAiRewriting(null);
    }
  };

  const handleSendReply = (reviewId: string) => {
    setReviews(reviews.map((r) => (r.id === reviewId ? { ...r, replied: true } : r)));
    toast.success("Reply posted successfully!");
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Welcome Header */}
        <div>
          <Badge variant="primary" className="mb-2">Management Portal</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">Greenfield Arena Management</h1>
          <p className="text-zinc-400 mt-1">Manage schedules, dynamic pricing rules, reviews, and bookings check-in.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-b border-zinc-900 pb-3">
          {["overview", "scheduler", "reviews", "verifier"].map((tab) => (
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

        {/* Tab Content Panels */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6"
            >
              {/* Analytics metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Today Bookings", value: "7 slots", icon: Calendar, color: "text-blue-500" },
                  { label: "Revenue generated", value: "₹10,500", icon: DollarSign, color: "text-emerald-500" },
                  { label: "Turf Occupancy", value: "64.5%", icon: TrendingUp, color: "text-purple-500" },
                  { label: "Peak timings", value: "6-9 PM", icon: Clock, color: "text-orange-500" },
                ].map((item) => (
                  <Card key={item.label} className="p-5 border-zinc-900 bg-zinc-900/10">
                    <div className="flex justify-between items-start text-xs text-zinc-500 font-bold uppercase">
                      <span>{item.label}</span>
                      <item.icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div className="text-2xl font-black mt-3">{item.value}</div>
                  </Card>
                ))}
              </div>

              {/* AI Coaching Tips */}
              <Card className="p-5 border-emerald-950/40 bg-gradient-to-br from-emerald-950/15 via-zinc-950 to-zinc-950 space-y-3 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl" />
                <h3 className="font-extrabold text-sm flex items-center gap-1.5 text-emerald-400">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  AI Suggested Actions
                </h3>
                <div className="space-y-2.5 text-xs text-zinc-400">
                  {aiSuggestions.map((s, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5" />
                      <p>{s}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === "scheduler" && (
            <motion.div
              key="scheduler"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Dynamic Pricing Rules</h3>
                <Button size="sm" className="gap-2">
                  <Plus className="h-3.5 w-3.5" /> Add Rule
                </Button>
              </div>

              <div className="space-y-3">
                {pricingRules.map((rule) => (
                  <Card key={rule.id} className="p-4 border-zinc-900 bg-zinc-900/10 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-zinc-200 text-sm">{rule.name}</h4>
                      <p className="text-zinc-500 mt-0.5">{rule.days} · {rule.start} - {rule.end}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="primary" className="bg-emerald-950 text-emerald-400 border-emerald-900 text-xs">
                        {rule.multiplier}
                      </Badge>
                      <button className="text-zinc-500 hover:text-red-500 transition-colors">
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "reviews" && (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-bold">Feedback Portal</h3>

              <div className="space-y-4">
                {reviews.map((rev) => (
                  <Card key={rev.id} className="p-5 border-zinc-900 bg-zinc-900/10 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-zinc-200">{rev.player}</span>
                        <div className="text-[10px] text-zinc-500 font-bold mt-0.5">Rating: {rev.rating} ★</div>
                      </div>
                      <Badge variant="secondary" className="text-[9px] border-emerald-900 text-emerald-400 bg-emerald-950/10">
                        AI Summary: {rev.aiSummary}
                      </Badge>
                    </div>

                    <p className="text-xs text-zinc-400 italic font-semibold leading-relaxed">
                      &ldquo;{rev.content}&rdquo;
                    </p>

                    {/* Respond form */}
                    {!rev.replied ? (
                      <div className="space-y-3 pt-3 border-t border-zinc-900">
                        <div className="flex gap-2">
                          <textarea
                            rows={2}
                            placeholder="Write response..."
                            value={replyInputs[rev.id] || ""}
                            onChange={(e) => setReplyInputs({ ...replyInputs, [rev.id]: e.target.value })}
                            className="w-full bg-transparent border border-zinc-900 p-2.5 rounded-xl text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 resize-none"
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleImproveResponse(rev.id, replyInputs[rev.id] || "Thank you for the review")}
                            disabled={aiRewriting === rev.id}
                            className="text-xs font-semibold border-emerald-950/40 text-emerald-400 hover:bg-emerald-950/10 gap-1.5"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            AI Assist Rewrite
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleSendReply(rev.id)}
                            disabled={!replyInputs[rev.id]?.trim()}
                            className="gap-1.5"
                          >
                            <Send className="h-3 w-3" />
                            Send
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-600 italic">Reply sent successfully!</div>
                    )}
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "verifier" && (
            <motion.div
              key="verifier"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-bold flex items-center gap-2">
                <QrCode className="h-5 w-5 text-emerald-500" />
                Scan Check-In Code
              </h3>

              <Card className="p-6 border-zinc-900 bg-zinc-900/10 space-y-4 max-w-md">
                <form onSubmit={handleVerifyQR} className="space-y-3">
                  <label className="text-xs text-zinc-500 font-semibold block">Enter Check-in token</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. VERIFY-Rahul-Sharma"
                      value={verificationToken}
                      onChange={(e) => setVerificationToken(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl border border-zinc-900 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
                    />
                    <Button type="submit" disabled={verifying}>
                      {verifying ? "Verifying..." : "Check In"}
                    </Button>
                  </div>
                </form>

                {/* Checked in Details */}
                {verifiedBooking && (
                  <div className="p-4 rounded-2xl bg-emerald-950/10 border border-emerald-900/30 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <CheckCircle className="h-4 w-4" /> Checked In Success
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-zinc-400 pt-2 border-t border-emerald-900/20">
                      <div>
                        <span className="text-[10px] text-zinc-600 block">Player</span>
                        <span className="font-semibold text-zinc-300">{verifiedBooking.player}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-600 block">Sport</span>
                        <span className="font-semibold text-zinc-300">{verifiedBooking.sport}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[10px] text-zinc-600 block">Timing slot</span>
                        <span className="font-semibold text-zinc-300">{verifiedBooking.timing}</span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
