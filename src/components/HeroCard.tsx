import { motion } from "motion/react";
import { Sparkles, Flame, Trophy, Clock, ArrowUpRight } from "lucide-react";
import { StudentProfile } from "../types";

interface HeroCardProps {
  student: StudentProfile;
  totalCourses: number;
}

export default function HeroCard({ student, totalCourses }: HeroCardProps) {
  // Simple greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <article
      id="hero-bento-tile"
      className="col-span-1 lg:col-span-3 bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 md:p-8 relative overflow-hidden group shadow-xl"
    >
      {/* Background visual graphics - abstract mesh grids & gradients */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-purple-500/5 to-transparent z-0 opacity-80" />
      <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 z-0" />
      <div className="absolute inset-0 bg-grid-grid-glow grain-overlay pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row justify-between h-full gap-6">
        {/* Left Side: Text Greetings */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/50 border border-indigo-800/30 text-indigo-400 text-xs font-medium mb-4">
              <Sparkles size={12} />
              <span className="font-mono">NEXT-GEN STUDENT PLATFORM</span>
            </div>

            <h1 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-white mb-2 leading-tight">
              {getGreeting()}, <span className="text-zinc-200">{student.name}</span>!
            </h1>
            <p className="text-sm text-zinc-400 max-w-md font-sans">
              Welcome back to your dashboard. You are on track to complete your coursework this week! Take a look at your current syllabus.
            </p>
          </div>

          {/* Core mini bento indicators */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
            <div className="bg-zinc-900/60 p-3 rounded-2xl border border-zinc-850">
              <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1">
                Active Courses
              </span>
              <span className="text-xl font-bold text-white font-display flex items-baseline gap-1">
                {totalCourses} <span className="text-xs font-normal text-zinc-500">enrolled</span>
              </span>
            </div>
            
            <div className="bg-zinc-900/60 p-3 rounded-2xl border border-zinc-850">
              <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1">
                Study Streak
              </span>
              <span className="text-xl font-bold text-amber-500 font-display flex items-center gap-1.5">
                <Flame size={18} className="text-amber-500 fill-amber-500/20" />
                {student.streak} <span className="text-xs font-normal text-zinc-500">Days</span>
              </span>
            </div>

            <div className="col-span-2 md:col-span-1 bg-zinc-900/60 p-3 rounded-2xl border border-zinc-850">
              <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1">
                Achievements
              </span>
              <span className="text-xl font-bold text-indigo-400 font-display flex items-center gap-1.5">
                <Trophy size={16} className="text-indigo-400" />
                Level 12 <span className="text-xs font-normal text-zinc-500">({student.xp} xp)</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Progress Circle Card & Streak Indicator Widget */}
        <div className="flex flex-col justify-center items-center md:items-end gap-4 min-w-[200px] border-t md:border-t-0 md:border-l border-zinc-900 pt-6 md:pt-0 md:pl-6">
          <div className="relative flex items-center justify-center p-2">
            {/* SVG circle meter */}
            <svg className="w-28 h-28 transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="46"
                className="stroke-zinc-900"
                strokeWidth="8"
                fill="transparent"
              />
              <motion.circle
                cx="56"
                cy="56"
                r="46"
                className="stroke-indigo-500"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 46}
                initial={{ strokeDashoffset: 2 * Math.PI * 46 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 46 * (1 - 0.74) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-2xl font-bold text-white font-display">74%</span>
              <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 block">Weekly Completion</span>
            </div>
          </div>

          <div className="text-center md:text-right mt-2">
            <span className="text-xs text-zinc-400 flex items-center justify-center md:justify-end gap-1 font-mono">
              <Clock size={12} />
              Est. time: <strong className="text-zinc-200">~2.4 hrs</strong> today
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
