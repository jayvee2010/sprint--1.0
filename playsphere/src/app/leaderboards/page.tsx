"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Medal, Users, MapPin, Activity, Flame, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const SPORTS = ["Football", "Badminton", "Cricket", "Pickleball", "Basketball"];
const CATEGORIES = [
  { value: "CITY", label: "Pune Standings" },
  { value: "FRIENDS", label: "Friends League" },
  { value: "ALL_TIME", label: "All Time Leaders" },
];

const mockLeaderboardData: Record<string, any[]> = {
  Football: [
    { rank: 1, name: "Vikram Rao", score: 920, matches: 63, winRate: "78%", streak: 12, isCurrent: false },
    { rank: 2, name: "Arjun Patel", score: 810, matches: 54, winRate: "72%", streak: 8, isCurrent: false },
    { rank: 3, name: "Rohan Mehta", score: 780, matches: 47, winRate: "68%", streak: 4, isCurrent: false },
    { rank: 4, name: "Rahul Sharma (You)", score: 620, matches: 32, winRate: "62.5%", streak: 5, isCurrent: true },
    { rank: 5, name: "Kabir Singh", score: 590, matches: 35, winRate: "58%", streak: 3, isCurrent: false },
  ],
  Badminton: [
    { rank: 1, name: "Aisha Khan", score: 840, matches: 42, winRate: "81%", streak: 9, isCurrent: false },
    { rank: 2, name: "Rahul Sharma (You)", score: 680, matches: 16, winRate: "75%", streak: 2, isCurrent: true },
    { rank: 3, name: "Sameer Joshi", score: 610, matches: 22, winRate: "64%", streak: 1, isCurrent: false },
    { rank: 4, name: "Ananya Iyer", score: 550, matches: 18, winRate: "55%", streak: 0, isCurrent: false },
    { rank: 5, name: "Neha Kulkarni", score: 480, matches: 15, winRate: "48%", streak: 1, isCurrent: false },
  ],
  Cricket: [
    { rank: 1, name: "Vikram Rao", score: 950, matches: 68, winRate: "82%", streak: 14, isCurrent: false },
    { rank: 2, name: "Kabir Singh", score: 710, matches: 45, winRate: "62%", streak: 4, isCurrent: false },
    { rank: 3, name: "Arjun Patel", score: 680, matches: 38, winRate: "60%", streak: 2, isCurrent: false },
  ],
  Pickleball: [
    { rank: 1, name: "Divya Menon", score: 880, matches: 40, winRate: "85%", streak: 11, isCurrent: false },
    { rank: 2, name: "Priya Nair", score: 520, matches: 24, winRate: "54%", streak: 0, isCurrent: false },
  ],
  Basketball: [
    { rank: 1, name: "Arjun Patel", score: 790, matches: 41, winRate: "70%", streak: 6, isCurrent: false },
    { rank: 2, name: "Sameer Joshi", score: 690, matches: 33, winRate: "66%", streak: 3, isCurrent: false },
  ],
};

export default function LeaderboardsPage() {
  const [selectedSport, setSelectedSport] = useState("Football");
  const [selectedCategory, setSelectedCategory] = useState("CITY");
  const [searchQuery, setSearchQuery] = useState("");

  const leaderboardList = mockLeaderboardData[selectedSport] || [];

  const filteredLeaderboard = leaderboardList.filter((player) =>
    player.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-zinc-300 fill-zinc-300" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600 fill-amber-600" />;
      default:
        return <span className="text-zinc-500 font-semibold w-5 text-center text-xs">{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge variant="primary" className="mb-2">Standings</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">Arena Leaderboards</h1>
          <p className="text-zinc-400 mt-2 max-w-lg mx-auto">
            Compare stats with friends, local players, and state-wide champions. Climb the ranks to unlock exclusive badges!
          </p>
        </div>

        {/* Filters Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Sports Selection */}
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-semibold text-zinc-500">Select Sport</label>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map((sport) => (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    selectedSport === sport
                      ? "bg-emerald-950 border-emerald-700 text-emerald-400"
                      : "border-zinc-900 bg-zinc-900/20 text-zinc-400 hover:border-zinc-800"
                  }`}
                >
                  {sport}
                </button>
              ))}
            </div>
          </div>

          {/* Scope selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500 font-bold block">Scope</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-zinc-900 bg-zinc-900/50 text-xs text-zinc-200 outline-none focus:border-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value} className="bg-zinc-950 text-zinc-300">
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Leaderboard Table */}
        <Card className="p-6 border-zinc-900 bg-zinc-900/10 backdrop-blur-md">
          {/* Search bar inside leaderboard */}
          <div className="flex justify-between items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Search player..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 rounded-xl border border-zinc-900 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-semibold">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              <span>Pune, Kharadi</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-zinc-300">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="pb-3 w-16">Rank</th>
                  <th className="pb-3">Player</th>
                  <th className="pb-3 text-center">Score (Identity)</th>
                  <th className="pb-3 text-center">Matches</th>
                  <th className="pb-3 text-center">Win Rate</th>
                  <th className="pb-3 text-right">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/30">
                {filteredLeaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-zinc-500 text-xs">
                      No leaderboard entries found. Play matches to climb here!
                    </td>
                  </tr>
                ) : (
                  filteredLeaderboard.map((player) => (
                    <tr
                      key={player.name}
                      className={`hover:bg-zinc-900/20 transition-all ${
                        player.isCurrent ? "bg-emerald-950/10 text-emerald-300 font-bold" : ""
                      }`}
                    >
                      <td className="py-4 pl-1">{getRankIcon(player.rank)}</td>
                      <td className="py-4 flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center font-black text-xs">
                          {player.name[0]}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{player.name}</div>
                          {player.isCurrent && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-900">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 text-center font-semibold text-zinc-200">
                        {player.score}
                      </td>
                      <td className="py-4 text-center text-xs text-zinc-400">{player.matches}</td>
                      <td className="py-4 text-center text-xs font-bold text-emerald-500">
                        {player.winRate}
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="inline-flex items-center gap-1 text-orange-500 text-xs font-bold">
                          <Flame className="h-3.5 w-3.5 fill-orange-500" />
                          <span>{player.streak}w</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
