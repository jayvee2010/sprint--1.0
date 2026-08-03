"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  ArrowRight,
  MapPin,
  CalendarCheck,
  Award,
  Users,
  BrainCircuit,
  Shield,
  Sparkles,
  Trophy,
  Dumbbell,
  BarChart3,
  Heart,
  Star,
  Zap,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const features = [
  {
    icon: MapPin,
    title: "Venue Discovery",
    description: "Find premium turfs near you with interactive maps, smart filters, and real-time availability.",
    color: "from-emerald-500 to-emerald-600",
    gradient: "from-emerald-50 to-emerald-100 dark:from-emerald-950/50 dark:to-emerald-900/30",
  },
  {
    icon: Trophy,
    title: "Sports Identity",
    description: "Build your lifelong sports profile. Track every match, win, stat, and skill across years.",
    color: "from-amber-500 to-yellow-500",
    gradient: "from-amber-50 to-yellow-100 dark:from-amber-950/50 dark:to-yellow-900/30",
  },
  {
    icon: BrainCircuit,
    title: "AI Insights",
    description: "Get AI-powered performance analysis, personalized recommendations, and smart venue suggestions.",
    color: "from-violet-500 to-purple-600",
    gradient: "from-violet-50 to-purple-100 dark:from-violet-950/50 dark:to-purple-900/30",
  },
  {
    icon: CalendarCheck,
    title: "Smart Booking",
    description: "Book slots instantly, manage sessions, purchase bundles, and sync with your calendar.",
    color: "from-blue-500 to-cyan-500",
    gradient: "from-blue-50 to-cyan-100 dark:from-blue-950/50 dark:to-cyan-900/30",
  },
  {
    icon: Users,
    title: "Sports Community",
    description: "Join communities, create teams, find playing partners, and compete on leaderboards.",
    color: "from-rose-500 to-pink-500",
    gradient: "from-rose-50 to-pink-100 dark:from-rose-950/50 dark:to-pink-900/30",
  },
  {
    icon: Award,
    title: "Rewards & Gamification",
    description: "Earn points, unlock achievements, climb leaderboards, and get rewarded for every game.",
    color: "from-orange-500 to-red-500",
    gradient: "from-orange-50 to-red-100 dark:from-orange-950/50 dark:to-red-900/30",
  },
];

const stats = [
  { value: "500+", label: "Venues", icon: MapPin },
  { value: "50K+", label: "Players", icon: Users },
  { value: "100K+", label: "Bookings", icon: CalendarCheck },
  { value: "4.8★", label: "Avg Rating", icon: Star },
];

export default function HomePage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="flex flex-col">
      {/* ── Hero Section ── */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center justify-center overflow-hidden"
      >
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 via-white to-white dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-200/20 via-transparent to-transparent dark:from-emerald-900/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-200/20 via-transparent to-transparent dark:from-blue-900/10" />

        {/* Floating gradient orbs */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-blue-400/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,0,0,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center mb-6"
          >
            <Badge variant="primary" size="lg" className="px-4 py-1.5 text-sm gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              The Future of Sports is Here
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight mb-6"
          >
            <span className="text-zinc-900 dark:text-white">Your</span>
            <br />
            <span className="gradient-text">Sports Identity</span>
            <br />
            <span className="text-zinc-900 dark:text-white">Starts Here</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto mb-10"
          >
            Discover venues, book turfs, track every game, and build a lifelong sports profile.
            <span className="text-emerald-500 font-medium"> Not just booking — your legacy.</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/venues">
              <Button size="xl" className="text-base gap-2 w-full sm:w-auto">
                Explore Venues
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="xl" className="text-base w-full sm:w-auto">
                Create Free Account
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="h-5 w-5 mx-auto mb-2 text-emerald-500" />
                <div className="text-2xl font-bold text-zinc-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Features Section ── */}
      <section className="relative py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <Badge variant="primary" className="mb-4">Platform Features</Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
              Everything a sports <span className="gradient-text">player needs</span>
            </h2>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto">
              From venue discovery to lifelong sports identity — PlaySphere is the only platform you&apos;ll ever need.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeInUp}>
                <Card hover className="h-full group relative overflow-hidden">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                  />
                  <div className="relative z-10">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} text-white shadow-lg mb-4`}
                    >
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-zinc-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Sports Identity Section ── */}
      <section className="relative py-24 lg:py-32 bg-gradient-to-b from-emerald-50/50 to-white dark:from-zinc-900/50 dark:to-zinc-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="primary" className="mb-4">Key Differentiator</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Your sports history.<br />
                <span className="gradient-text">Your identity.</span>
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
                Unlike every other sports platform, PlaySphere builds a persistent, 
                lifelong sports identity for every player. Every match, every stat, 
                every achievement is tracked forever — creating a data moat that 
                no competitor can replicate.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Trophy, text: "Track matches, wins, losses across years" },
                  { icon: BarChart3, text: "AI-powered skill progression analytics" },
                  { icon: Heart, text: "Health & fitness integration with Google Fit" },
                  { icon: Shield, text: "Achievements, badges, streaks & milestones" },
                  { icon: Zap, text: "Personalized venue & sport recommendations" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <item.icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="glass rounded-3xl p-8 space-y-6">
                {/* Mock player profile card */}
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-2xl text-white font-bold">
                    R
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">Rahul Sharma</h4>
                    <p className="text-sm text-zinc-500">Level 24 · Football Pro</p>
                  </div>
                  <Badge variant="premium" className="ml-auto">🔥 12-week streak</Badge>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Matches", value: "247" },
                    { label: "Win Rate", value: "72%" },
                    { label: "Wins", value: "178" },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                      <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stat.value}</div>
                      <div className="text-xs text-zinc-500">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Sport identities */}
                <div className="space-y-3">
                  {[
                    { sport: "Football", level: "Advanced", matches: 142, winRate: "68%", bgClass: "bg-emerald-100 dark:bg-emerald-900/30", textClass: "text-emerald-600 dark:text-emerald-400" },
                    { sport: "Cricket", level: "Intermediate", matches: 68, winRate: "76%", bgClass: "bg-blue-100 dark:bg-blue-900/30", textClass: "text-blue-600 dark:text-blue-400" },
                    { sport: "Badminton", level: "Beginner", matches: 37, winRate: "54%", bgClass: "bg-violet-100 dark:bg-violet-900/30", textClass: "text-violet-600 dark:text-violet-400" },
                  ].map((sport) => (
                    <div key={sport.sport} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg ${sport.bgClass} flex items-center justify-center`}>
                          <Dumbbell className={`h-4 w-4 ${sport.textClass}`} />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{sport.sport}</div>
                          <div className="text-xs text-zinc-500">{sport.level}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{sport.matches} matches</div>
                        <div className="text-xs text-emerald-500">{sport.winRate} win rate</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Decorative element */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gradient-to-br from-emerald-400/20 to-blue-400/20 rounded-full blur-3xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-95" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,.3) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Ready to build your <span className="text-emerald-200">sports legacy</span>?
          </h2>
          <p className="text-lg text-emerald-100/80 mb-10 max-w-2xl mx-auto">
            Join thousands of players who are already tracking their game, discovering venues, and building their sports identity on PlaySphere.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button
                size="xl"
                variant="secondary"
                className="text-base gap-2 bg-white text-emerald-700 hover:bg-emerald-50 shadow-xl shadow-black/10 w-full sm:w-auto"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/venues">
              <Button
                size="xl"
                variant="outline"
                className="text-base border-white/30 text-white hover:bg-white/10 w-full sm:w-auto"
              >
                Browse Venues
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Footer note space ── */}
      <div className="h-0" />
    </div>
  );
}
