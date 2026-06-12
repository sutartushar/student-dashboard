import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, ChevronRight, BarChart2, Zap, ArrowUp, Activity } from "lucide-react";

export default function ActivityCard() {
  const [activeTab, setActiveTab] = useState<"contributions" | "analytics">("contributions");
  const [hoveredCell, setHoveredCell] = useState<{ day: string; value: number } | null>(null);

  // Generate mock learning history over the last 18 weeks (18 columns x 7 days)
  const activityData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const data = [];
    
    // Create random but structured learning sessions
    for (let c = 0; c < 22; c++) {
      const column = [];
      for (let r = 0; r < 7; r++) {
        // High values mid-week, lower on weekends, some completely empty
        const isWeekend = r === 0 || r === 6;
        let p = Math.random() > 0.15 ? Math.floor(Math.random() * 5) : 0;
        if (isWeekend) p = Math.random() > 0.5 ? Math.floor(Math.random() * 2) : 0;
        
        column.push({
          level: p, // 0 to 4
          hours: p === 0 ? 0 : p * 1.5 + parseFloat((Math.random() * 1).toFixed(1)),
          dayIndex: r
        });
      }
      data.push(column);
    }
    return data;
  }, []);

  const getHeatColor = (level: number) => {
    switch (level) {
      case 0: return "bg-zinc-900 border-transparent hover:bg-zinc-850";
      case 1: return "bg-indigo-950 border-indigo-900/30 hover:bg-indigo-900/50";
      case 2: return "bg-indigo-800/60 border-indigo-700/30 hover:bg-indigo-700/70";
      case 3: return "bg-indigo-600 border-indigo-500/40 hover:bg-indigo-500/80";
      case 4: return "bg-purple-500 border-purple-400/50 hover:bg-purple-400";
      default: return "bg-zinc-900";
    }
  };

  // Monthly labels placement mapping
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  // Weekly stats
  const weeklyAnalyticsData = [
    { day: "Mon", hrs: 3.2, xp: 240 },
    { day: "Tue", hrs: 4.5, xp: 350 },
    { day: "Wed", hrs: 1.8, xp: 120 },
    { day: "Thu", hrs: 5.1, xp: 420 },
    { day: "Fri", hrs: 2.3, xp: 180 },
    { day: "Sat", hrs: 0.8, xp: 50 },
    { day: "Sun", hrs: 1.5, xp: 100 },
  ];

  const maxWeeklyHrs = Math.max(...weeklyAnalyticsData.map(d => d.hrs));

  return (
    <section
      id="activity-bento-tile"
      className="col-span-1 lg:col-span-3 bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 relative overflow-hidden group shadow-xl flex flex-col justify-between"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
      
      {/* Header with tabs */}
      <div className="flex items-center justify-between z-10 mb-4 pb-3 border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-purple-400" />
          <h2 className="font-display font-medium text-sm text-zinc-300">Activity Tracker</h2>
        </div>

        <div className="flex bg-zinc-900/60 p-0.5 rounded-lg border border-zinc-800">
          <button
            onClick={() => setActiveTab("contributions")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
              activeTab === "contributions"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Syllabus Grid
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
              activeTab === "analytics"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Weekly Output
          </button>
        </div>
      </div>

      {/* Main Body content changes between contributions & analytics */}
      <div className="relative z-10 flex-1 flex flex-col justify-center min-h-[140px]">
        <AnimatePresence mode="wait">
          {activeTab === "contributions" ? (
            <motion.div
              key="contributions-graph"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col"
            >
              {/* Heatmap Grid wrapper */}
              <div className="overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide">
                <div className="flex gap-1 min-w-[340px]">
                  {/* Row indicator labels */}
                  <div className="flex flex-col justify-between text-[10px] font-mono text-zinc-600 pr-1.5 pt-4 pb-1">
                    <span>M</span>
                    <span>W</span>
                    <span>F</span>
                  </div>

                  {/* Grid block columns */}
                  <div className="flex flex-1 flex-col gap-1">
                    {/* Month header flags */}
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 pb-1.5 px-1">
                      {monthLabels.map((lbl, idx) => (
                        <span key={idx}>{lbl}</span>
                      ))}
                    </div>

                    <div className="flex gap-1">
                      {activityData.map((col, colIdx) => (
                        <div key={colIdx} className="flex flex-col gap-1">
                          {col.map((cell, rowIdx) => (
                            <motion.div
                              key={rowIdx}
                              onHoverStart={() => setHoveredCell({
                                day: `Week ${colIdx + 1}, Day ${rowIdx + 1}`,
                                value: cell.hours
                              })}
                              onHoverEnd={() => setHoveredCell(null)}
                              className={`w-[11px] h-[11px] rounded-[3px] border transition-all duration-200 cursor-pointer ${getHeatColor(cell.level)}`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom guide and reactive state details */}
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mt-3 pt-3 border-t border-zinc-900/40">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500 uppercase">Legend:</span>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 bg-zinc-900 border border-zinc-800 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-indigo-950 border border-indigo-900/30 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-indigo-800/60 border border-indigo-700/30 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-indigo-600 border border-indigo-500/40 rounded-[2px]" />
                    <div className="w-2.5 h-2.5 bg-purple-500 border border-purple-400/50 rounded-[2px]" />
                  </div>
                </div>

                <div className="text-right h-4 flex items-center justify-end text-[10px]">
                  {hoveredCell ? (
                    <span className="text-indigo-400 font-semibold animate-pulse">
                      {hoveredCell.value === 0 ? "0 hrs studied" : `${hoveredCell.value} hrs studied`}
                    </span>
                  ) : (
                    <span className="text-zinc-500">Hover tiles for details</span>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="analytics-bars"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-7 gap-2 items-end pt-3">
                {weeklyAnalyticsData.map((d, index) => {
                  const pct = (d.hrs / maxWeeklyHrs) * 85; 
                  return (
                    <div key={index} className="flex flex-col items-center gap-2 group/bar">
                      <div className="text-[10px] font-mono text-zinc-500 font-semibold opacity-0 group-hover/bar:opacity-100 transition-opacity">
                        {d.hrs}h
                      </div>
                      <div className="w-full bg-zinc-900/60 h-28 rounded-2xl border border-zinc-850 overflow-hidden flex items-end">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{ duration: 0.8, delay: index * 0.05, ease: "easeOut" }}
                          className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 group-hover/bar:from-indigo-500 group-hover/bar:to-purple-400 rounded-t-xl transition-all"
                        />
                      </div>
                      <span className="text-[10px] font-mono font-medium text-zinc-500 group-hover/bar:text-zinc-300">
                        {d.day}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Weekly Analytics KPI Card overlay */}
              <div className="grid grid-cols-2 gap-3 mt-1 bg-zinc-900/40 p-3 rounded-2xl border border-zinc-850">
                <div className="flex gap-2.5 items-center">
                  <div className="p-2 rounded-xl bg-indigo-950/40 text-indigo-400 border border-indigo-900/30">
                    <BarChart2 size={14} />
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block">Weekly Avg</span>
                    <strong className="text-xs text-zinc-100">3.1 hours/day</strong>
                  </div>
                </div>
                
                <div className="flex gap-2.5 items-center">
                  <div className="p-2 rounded-xl bg-purple-950/40 text-purple-400 border border-purple-900/30">
                    <Zap size={14} />
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase font-mono block">Effort Rating</span>
                    <strong className="text-xs text-zinc-100 flex items-center gap-1">
                      98% Optimal <ArrowUp size={10} className="text-emerald-500" />
                    </strong>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
