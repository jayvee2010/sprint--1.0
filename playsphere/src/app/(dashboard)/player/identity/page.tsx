"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Flame,
  Activity,
  Award,
  Zap,
  Target,
  Sparkles,
  TrendingUp,
  ShieldAlert,
  User,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function SportsIdentityHub() {
  const [identities, setIdentities] = useState<any[]>([]);
  const [matchHistory, setMatchHistory] = useState<any[]>([]);
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIdentity = async () => {
      try {
        const aiRes = await fetch("/api/ai/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "player_insights" }),
        });
        const aiData = await aiRes.json();
        if (aiData.success) {
          setAiInsight(aiData.data);
        }

        setIdentities([
          { sport: "Football", level: "Advanced", matches: 32, wins: 20, losses: 12, winRate: "62.5%", streak: 4, stats: { goals: 15, assists: 9, mvps: 3 } },
          { sport: "Badminton", level: "Intermediate", matches: 16, wins: 12, losses: 4, winRate: "75%", streak: 2, stats: { points: 340, mvps: 2 } },
        ]);

        setMatchHistory([
          { id: "m1", title: "Friendly 7v7 Match", sport: "Football", venue: "Greenfield Sports Arena", date: "Yesterday", team: "Team A", stats: "2 Goals, 1 Assist", isWinner: true, isMVP: true },
          { id: "m2", title: "Kharadi Badminton Singles", sport: "Badminton", venue: "Greenfield Sports Arena", date: "3 days ago", team: "N/A", stats: "Won 21-18, 21-15", isWinner: true, isMVP: false },
          { id: "m3", title: "Weekend Futsal League", sport: "Football", venue: "Apex Indoor Turf", date: "1 week ago", team: "Team B", stats: "1 Goal", isWinner: false, isMVP: false },
        ]);
      } catch {
        toast.error("Failed to load sports identity profile");
      } finally {
        setLoading(false);
      }
    };
    fetchIdentity();
  }, []);

  // Custom SVG Radar Chart polygon calculations
  // Center: (100, 100). Radius: 70
  // Stamina (0°), Attack (72°), Defense (144°), Skill (216°), Teamwork (288°)
  const getRadarPoints = () => {
    const values = [0.85, 0.9, 0.7, 0.8, 0.95]; // Stamina, Attack, Defense, Skill, Teamwork values out of 1.0
    const center = 100;
    const r = 70;
    const points = values.map((val, idx) => {
      const angle = (idx * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = center + r * val * Math.cos(angle);
      const y = center + r * val * Math.sin(angle);
      return `${x},${y}`;
    });
    return points.join(" ");
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Hub Header */}
        <div className="text-center md:text-left space-y-2">
          <Badge variant="primary" className="bg-emerald-950 text-emerald-400 border-emerald-800">
            PlaySphere Sports Moat
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">Your Sports Identity</h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            This is your permanent sports legacy. Every goal, run, wicket, streak, and fitness metric is preserved here over years.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Columns: Performance Indices & Skill cards */}
          <div className="md:col-span-2 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-500" />
              Skill Profiles
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              {loading ? (
                [1, 2].map((i) => (
                  <div key={i} className="h-44 rounded-2xl bg-zinc-900 animate-pulse" />
                ))
              ) : (
                identities.map((item) => (
                  <Card key={item.sport} className="p-5 border-zinc-900 bg-zinc-900/10 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-lg font-bold text-zinc-200">{item.sport}</h4>
                        <span className="text-[10px] text-zinc-500">Skill Level</span>
                        <div className="text-emerald-400 font-bold text-sm mt-0.5">{item.level}</div>
                      </div>
                      <Badge variant="secondary" className="text-orange-500 border-orange-950 bg-orange-950/10 gap-1 text-[10px]">
                        <Flame className="h-3 w-3 fill-orange-500" />
                        {item.streak}w Streak
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-900">
                      <div>
                        <span className="text-[9px] text-zinc-500 block">Matches</span>
                        <span className="text-sm font-extrabold text-zinc-300">{item.matches}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 block">Win Rate</span>
                        <span className="text-sm font-extrabold text-emerald-500">{item.winRate}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 block">MVPs</span>
                        <span className="text-sm font-extrabold text-yellow-500">{item.stats.mvps || 0}</span>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Match History logs */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Activity className="h-5 w-5 text-zinc-500" />
                Longitudinal Match Records
              </h3>

              <div className="space-y-3">
                {matchHistory.map((match) => (
                  <Card key={match.id} className="p-4 border-zinc-900 bg-zinc-900/10 flex justify-between items-center text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-200 text-sm">{match.title}</span>
                        <Badge variant="secondary" className="text-[8px] border-zinc-800 text-zinc-500">
                          {match.sport}
                        </Badge>
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        {match.venue} · {match.date}
                      </div>
                      <p className="text-zinc-400 font-semibold mt-0.5">Stats: {match.stats}</p>
                    </div>

                    <div className="text-right space-y-1">
                      {match.isWinner ? (
                        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900">
                          WINNER
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                          PLAYED
                        </span>
                      )}
                      {match.isMVP && (
                        <div className="text-[9px] text-yellow-500 font-bold flex items-center justify-end gap-0.5">
                          <Trophy className="h-3 w-3 fill-yellow-500" />
                          <span>MVP Award</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Performance Index Radar & Coach Profile Card */}
          <div className="md:col-span-1 space-y-6">
            {/* SVG Radar Chart Card */}
            <Card className="p-5 border-zinc-900 bg-zinc-900/10 flex flex-col items-center">
              <h4 className="font-extrabold text-sm text-zinc-300 mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                Performance Index
              </h4>
              <svg width="200" height="200" className="opacity-90">
                {/* Background grids */}
                <polygon points="100,30 166,79 141,157 59,157 33,79" fill="none" stroke="#27272a" strokeWidth="1" />
                <polygon points="100,50 148,84 130,138 70,138 51,84" fill="none" stroke="#27272a" strokeWidth="1" />
                <polygon points="100,65 132,88 120,123 80,123 67,88" fill="none" stroke="#27272a" strokeWidth="1" />

                {/* Axes */}
                <line x1="100" y1="100" x2="100" y2="30" stroke="#27272a" strokeWidth="1" />
                <line x1="100" y1="100" x2="166" y2="79" stroke="#27272a" strokeWidth="1" />
                <line x1="100" y1="100" x2="141" y2="157" stroke="#27272a" strokeWidth="1" />
                <line x1="100" y1="100" x2="59" y2="157" stroke="#27272a" strokeWidth="1" />
                <line x1="100" y1="100" x2="33" y2="79" stroke="#27272a" strokeWidth="1" />

                {/* Filled Radar Polygon */}
                <polygon points={getRadarPoints()} fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="2" />

                {/* Labels */}
                <text x="100" y="22" fill="#71717a" fontSize="8" textAnchor="middle">Stamina</text>
                <text x="172" y="82" fill="#71717a" fontSize="8" textAnchor="start">Attack</text>
                <text x="145" y="167" fill="#71717a" fontSize="8" textAnchor="start">Defense</text>
                <text x="55" y="167" fill="#71717a" fontSize="8" textAnchor="end">Skill</text>
                <text x="28" y="82" fill="#71717a" fontSize="8" textAnchor="end">Teamwork</text>
              </svg>
            </Card>

            {/* AI Profile Summarizer */}
            <Card className="p-5 border-emerald-950/40 bg-gradient-to-br from-emerald-950/10 via-zinc-950 to-zinc-950 space-y-3">
              <h4 className="font-extrabold text-sm flex items-center gap-1.5 text-emerald-400">
                <Sparkles className="h-4 w-4" />
                AI Player Identity Card
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Player Type:</span>
                  <span className="font-bold text-zinc-300">Tenacious Midfielder</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Consistency:</span>
                  <span className="font-bold text-emerald-500">94.5% (Elite)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Preferred Slot:</span>
                  <span className="font-bold text-zinc-300">Wednesdays 6:00 PM</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed pt-2 border-t border-zinc-900">
                &ldquo;You excel in box-to-box play with high defensive workrates. Partnering with Vikram Rao boosts your winrate by 15%.&rdquo;
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
