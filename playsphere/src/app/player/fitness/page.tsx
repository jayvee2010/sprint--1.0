"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Flame, Zap, Award, RefreshCw, BarChart2, Heart, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function FitnessSyncPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [googleFitConnected, setGoogleFitConnected] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/rewards");
      const data = await res.json();

      // Set initial mock health logs
      setLogs([
        { date: "Today", steps: 11200, calories: 580, distance: "8.4 km", activeMinutes: 70 },
        { date: "Yesterday", steps: 8500, calories: 420, distance: "6.2 km", activeMinutes: 45 },
        { date: "2 days ago", steps: 12400, calories: 640, distance: "9.3 km", activeMinutes: 80 },
        { date: "3 days ago", steps: 6700, calories: 310, distance: "5.0 km", activeMinutes: 30 },
      ]);
    } catch {
      toast.error("Failed to load fitness logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    // Simulate reading step counts from Google Fit API
    const generatedSteps = Math.floor(6000 + Math.random() * 8000);
    const calories = Math.floor(generatedSteps * 0.05);
    const distance = parseFloat((generatedSteps * 0.00075).toFixed(1));
    const activeMinutes = Math.floor(generatedSteps / 150);

    try {
      const res = await fetch("/api/fit/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          steps: generatedSteps,
          calories,
          distance,
          activeMinutes,
          date: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Synced successfully! Earned ${data.data.earnedPoints} reward points! 🏃‍♂️`);
        // Refresh logs list
        setLogs([
          { date: "Just now", steps: generatedSteps, calories, distance: `${distance} km`, activeMinutes },
          ...logs.slice(1),
        ]);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast.error(err.message || "Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <Badge variant="primary" className="mb-2">Google Fit Sync</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight">Fitness Activity Log</h1>
            <p className="text-sm text-zinc-400 mt-1">Convert your steps, calories, and workouts into redeemable reward points.</p>
          </div>

          <Button onClick={handleSync} disabled={syncing || !googleFitConnected} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing..." : "Sync Activity"}
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Logs Feed */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <BarChart2 className="h-5 w-5 text-emerald-500" />
              Activity Ledger
            </h3>

            <div className="space-y-3">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-zinc-900 animate-pulse" />
                ))
              ) : (
                logs.map((log, idx) => (
                  <Card key={idx} className="p-4 border-zinc-900 bg-zinc-900/10 flex justify-between items-center text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-zinc-300 text-sm">{log.date}</span>
                      <div className="flex gap-4 text-zinc-500 mt-1">
                        <span>Steps: <strong className="text-zinc-300">{log.steps}</strong></span>
                        <span>Calories: <strong className="text-zinc-300">{log.calories} kcal</strong></span>
                        <span>Active: <strong className="text-zinc-300">{log.activeMinutes} mins</strong></span>
                      </div>
                    </div>
                    <Badge variant="primary" className="bg-emerald-950 text-emerald-400 border-emerald-900">
                      +{Math.floor(log.steps / 100)} pts
                    </Badge>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Integration Status & Convert Guide */}
          <div className="md:col-span-1 space-y-6">
            {/* Status Card */}
            <Card className="p-5 border-zinc-900 bg-zinc-900/20 space-y-4">
              <h4 className="font-bold text-sm text-zinc-300 flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                Connection Status
              </h4>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Google Fit Sync:</span>
                <span className="font-bold text-emerald-500">Connected</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full border-zinc-800 text-zinc-400 hover:text-zinc-300"
                onClick={() => setGoogleFitConnected(!googleFitConnected)}
              >
                {googleFitConnected ? "Disconnect Account" : "Connect Account"}
              </Button>
            </Card>

            {/* AI conversion helper */}
            <Card className="p-5 border-emerald-950/40 bg-gradient-to-br from-emerald-950/15 via-zinc-950 to-zinc-950 space-y-3">
              <h4 className="font-extrabold text-sm flex items-center gap-1.5 text-emerald-400">
                <TrendingUp className="h-4 w-4" />
                Fitness-to-Points Rule
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                For every **100 steps** logged from Google Fit, you earn **1 reward point**. Points are pooled automatically into your wallet. Max limit: 200 pts per day.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
