/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Flame, 
  Cpu, 
  Database,
  LayoutGrid,
  TrendingUp,
  Activity,
  Award,
  BookOpen,
  Calendar,
  Layers,
  ArrowUpRight,
  RefreshCw,
  Check
} from "lucide-react";

import { Course, SidebarTab, StudentProfile } from "./types";
import Sidebar from "./components/Sidebar";
import HeroCard from "./components/HeroCard";
import CourseCard from "./components/CourseCard";
import ActivityCard from "./components/ActivityCard";
import SupabaseSyncPanel from "./components/SupabaseSyncPanel";

export default function App() {
  const [activeTab, setActiveTab] = useState<SidebarTab>("dashboard");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Database connector metadata returned by our Express backend
  const [fetchSource, setFetchSource] = useState("local (sandbox)");
  const [fetchError, setFetchError] = useState("");

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Student Profile details
  const [student, setStudent] = useState<StudentProfile>({
    name: "Tushar Sutar",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    streak: 8,
    xp: 4850,
    completedHrs: 24.5
  });

  // Fetch courses from server API
  const refreshCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/courses");
      const data = await res.json();
      if (data && data.data) {
        setCourses(data.data);
        setFetchSource(data.source);
        setFetchError(data.error || "");
      }
    } catch (err: any) {
      console.error("Failed to query courses:", err);
      setFetchError("API connection interrupted. Operating in local sandbox offline mode.");
    } finally {
      setTimeout(() => setLoading(false), 600); // Small timeout to ensure loading skeleton is beautifully visible
    }
  };

  useEffect(() => {
    refreshCourses();

    // Auto Collapse sidebar depending on initial screen dimensions
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Update a course's progress
  const handleUpdateProgress = async (id: string, newProgress: number) => {
    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: newProgress }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCourses(prev => prev.map(c => c.id === id ? updated : c));
        // Bump student XP slightly
        setStudent(prev => ({
          ...prev,
          xp: prev.xp + 50
        }));
      }
    } catch (err) {
      console.error("Error updating course progression:", err);
    }
  };

  // Delete a course
  const handleDeleteCourse = async (id: string) => {
    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCourses(prev => prev.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Error deleting course:", err);
    }
  };

  // Add course
  const handleAddCourse = async (title: string, progress: number, icon_name: string) => {
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, progress, icon_name }),
      });
      if (res.ok) {
        const data = await res.json();
        setCourses(prev => [...prev, data]);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error creating course:", err);
      return false;
    }
  };

  // Reset Mock Database values
  const handleResetDatabase = async () => {
    try {
      const res = await fetch("/api/courses/reset", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setCourses(data.data);
        setFetchSource("local");
        setFetchError("");
      }
    } catch (err) {
      console.error("Error resetting mockup database:", err);
    }
  };

  // Framer Motion staggered grid templates
  const gridContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const bentoTileVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 260, 
        damping: 22 
      } 
    }
  };

  return (
    <div id="learning-dashboard-app" className="flex bg-[#050507] text-[#f4f4f5] font-sans min-h-screen antialiased overflow-x-hidden selection:bg-indigo-500/30 selection:text-white">
      {/* Dynamic ambient halo backlighting */}
      <div className="absolute top-[-300px] left-[-200px] w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-300px] right-[-200px] w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* COLLAPSIBLE SIDEBAR: Holds custom user layout states */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        student={student}
      />

      {/* MAIN CONTAINER WINDOW */}
      <main id="dashboard-window" className="flex-1 overflow-y-auto px-4 md:px-10 py-6 md:py-8 min-h-screen pb-24 md:pb-8 relative">
        <header className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
          <div>
            <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
              NEXT-GEN STUDENT PORTAL
            </span>
            <h2 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
              Learning Workspace
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 font-mono text-zinc-400">
                {fetchSource}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Status tracker */}
            <div id="quick-online-badge" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-850 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-zinc-400 lowercase truncate max-w-[120px] md:max-w-none">
                {student.name.toLowerCase()}@aether
              </span>
            </div>
            
            <button
              id="refresh-workspace-header-btn"
              onClick={refreshCourses}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850 hover:border-zinc-700 transition"
              title="Query and synchronize curriculum"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </header>

        {/* LOADING STATE - DYNAMIC SKELETON WITH SUBTLE PULSE ANIMATION */}
        {loading ? (
          <div id="skeleton-loader-bento" className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
            {/* Hero Skeleton */}
            <div className="col-span-1 lg:col-span-3 bg-zinc-950/80 border border-zinc-900/80 rounded-3xl p-8 h-[240px] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="h-4.5 bg-zinc-900 rounded-md w-36" />
                <div className="h-9 bg-zinc-900 rounded-lg w-2/3" />
                <div className="h-4 bg-zinc-900 rounded w-1/2" />
              </div>
              <div className="flex gap-4">
                <div className="h-12 bg-zinc-900 rounded-xl w-32" />
                <div className="h-12 bg-zinc-900 rounded-xl w-32" />
                <div className="h-12 bg-zinc-900 rounded-xl w-32" />
              </div>
            </div>

            {/* Courses Skeletons */}
            <div className="col-span-1 lg:col-span-3">
              <div className="h-5 bg-zinc-900 rounded w-44 mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((id) => (
                  <div key={id} className="bg-zinc-950/80 border border-zinc-900/80 rounded-2xl p-5 h-[175px] flex flex-col justify-between">
                    <div className="w-10 h-10 bg-zinc-900 rounded-xl" />
                    <div className="h-5 bg-zinc-900 rounded w-5/6 mt-3" />
                    <div className="space-y-2 mt-4">
                      <div className="h-3.5 bg-zinc-900 rounded w-1/3" />
                      <div className="h-1.5 bg-zinc-900 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Skeleton */}
            <div className="col-span-1 lg:col-span-3 bg-zinc-950/80 border border-zinc-900/80 rounded-3xl p-6 h-[220px]" />
          </div>
        ) : (
          /* MAIN COMPONENT ROTATORS DEPENDING ON SIDETAB SELECTOR */
          <div id="workspace-content-canvas" className="min-h-[500px]">
            {/* 1. DASHBOARD VIEW */}
            {activeTab === "dashboard" && (
              <motion.div
                variants={gridContainerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* HERO TILE */}
                <motion.div variants={bentoTileVariants} className="col-span-1 lg:col-span-3">
                  <HeroCard student={student} totalCourses={courses.length} />
                </motion.div>

                {/* COURSE TILES SECTION (DYNAMIC FROM DATABASE SOURCE) */}
                <motion.section variants={bentoTileVariants} className="col-span-1 lg:col-span-3">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Layers size={15} className="text-indigo-400" />
                      <h2 className="font-display font-medium text-sm text-zinc-300">Active Syllabus</h2>
                    </div>
                    <button
                      onClick={() => setActiveTab("courses")}
                      className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline font-mono"
                    >
                      Class Catalog <ArrowUpRight size={12} />
                    </button>
                  </div>

                  {courses.length === 0 ? (
                    <div className="text-center py-12 bg-zinc-950 border border-zinc-905 border-dashed rounded-2xl">
                      <p className="text-zinc-500 font-mono text-sm mb-3">No active courses registered.</p>
                      <button
                        onClick={() => setActiveTab("supabase")}
                        className="text-xs py-2 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:text-white border border-zinc-800 text-indigo-400 font-semibold"
                      >
                        Enroll course in sandbox
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {courses.map((course, index) => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          index={index}
                          onUpdateProgress={handleUpdateProgress}
                          onDeleteCourse={handleDeleteCourse}
                        />
                      ))}
                    </div>
                  )}
                </motion.section>

                {/* ACTIVITY SECTOR GRAPH TILE */}
                <motion.div variants={bentoTileVariants} className="col-span-1 lg:col-span-3">
                  <ActivityCard />
                </motion.div>
                
                {/* FOOTER INFO MODULES */}
                <motion.div variants={bentoTileVariants} className="col-span-1 lg:col-span-3 mt-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-900/60 flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-orange-950/40 text-orange-400 border border-orange-900/40">
                        <Award size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-zinc-500 block">Current Milestone</span>
                        <p className="text-xs font-semibold text-zinc-300">Advanced React Architect</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-900/60 flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-emerald-950/40 text-emerald-400 border border-emerald-900/40">
                        <TrendingUp size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-zinc-500 block">Weekly Study Completion</span>
                        <p className="text-xs font-semibold text-zinc-300">+22% Efficiency spike</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-900/60 flex flex-col justify-center text-xs font-mono text-zinc-500 hover:text-zinc-400 transition-colors pointer-events-none text-right md:text-left pr-4">
                      <span>✓ Auto-safemode syncing active</span>
                      <span>✓ Host connection: healthy</span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* 2. DEDICATED COURSES VIEW */}
            {activeTab === "courses" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center bg-zinc-950 p-6 border border-zinc-850 rounded-2xl">
                  <div>
                    <h3 className="font-display font-semibold text-lg text-white">Course Management</h3>
                    <p className="text-sm text-zinc-400">View detailed status of your enrolled syllabus courses or clear items.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("supabase")}
                    className="py-2 px-4 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/10"
                  >
                    Add Custom Spliced Course
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course, index) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      index={index}
                      onUpdateProgress={handleUpdateProgress}
                      onDeleteCourse={handleDeleteCourse}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* 3. DEDICATED GRAPHICAL ANALYTICS VIEW */}
            {activeTab === "activity" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <ActivityCard />
              </motion.div>
            )}

            {/* 4. SUPABASE SANDBOX INTEGRATION VIEW */}
            {activeTab === "supabase" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-zinc-950 p-6 border border-zinc-850 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
                  
                  <div className="flex items-center gap-3 mb-2">
                    <Database size={24} className="text-indigo-400" />
                    <h3 className="font-display font-bold text-xl text-white">Supabase Live Database Integration Hub</h3>
                  </div>
                  <p className="text-sm text-zinc-400 max-w-2xl mb-4 leading-relaxed font-sans">
                    Use our live service bridge to query records from a real Supabase Postgres database. Fill out your credentials or configure custom syllabus settings interactively.
                  </p>
                  
                  <div className="p-3 bg-zinc-900/60 rounded-xl border border-zinc-800 flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Check size={14} className="text-emerald-500 shrink-0" />
                    <span>Real-time database triggers will sync progression directly back to server files.</span>
                  </div>
                </div>

                <SupabaseSyncPanel
                  courses={courses}
                  fetchSource={fetchSource}
                  fetchError={fetchError}
                  onRefresh={refreshCourses}
                  onAddCourse={handleAddCourse}
                  onResetDatabase={handleResetDatabase}
                />
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
