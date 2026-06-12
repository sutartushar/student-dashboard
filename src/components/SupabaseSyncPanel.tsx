import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Database, 
  Settings, 
  Plus, 
  RefreshCw, 
  Check, 
  X, 
  AlertTriangle, 
  Layers, 
  Sparkles, 
  FileText,
  Cpu,
  LayoutGrid,
  TrendingUp,
  HelpCircle
} from "lucide-react";
import { Course, SupabaseConfig } from "../types";

interface SupabaseSyncPanelProps {
  courses: Course[];
  fetchSource: string;
  fetchError: string;
  onRefresh: () => void;
  onAddCourse: (title: string, progress: number, icon_name: string) => Promise<boolean>;
  onResetDatabase: () => void;
}

export default function SupabaseSyncPanel({
  courses,
  fetchSource,
  fetchError,
  onRefresh,
  onAddCourse,
  onResetDatabase,
}: SupabaseSyncPanelProps) {
  // Configuration State
  const [dbConfig, setDbConfig] = useState<SupabaseConfig>({
    supabaseUrl: "",
    supabaseAnonKey: "",
    enabled: false
  });
  
  const [saveLoading, setSaveLoading] = useState(false);
  const [notify, setNotify] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Form State for creating a course
  const [newTitle, setNewTitle] = useState("");
  const [newProgress, setNewProgress] = useState(50);
  const [newIconName, setNewIconName] = useState("Cpu");
  const [formOpen, setFormOpen] = useState(false);
  const [submittingCourse, setSubmittingCourse] = useState(false);

  // Load config on mount
  useEffect(() => {
    fetch("/api/supabase-config")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setDbConfig(data);
        }
      })
      .catch((err) => console.error("Error loading db config:", err));
  }, []);

  const showNotification = (message: string, type: "success" | "error" | "info" = "info") => {
    setNotify({ message, type });
    setTimeout(() => setNotify(null), 4000);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const response = await fetch("/api/supabase-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbConfig),
      });
      const resData = await response.json();
      if (response.ok) {
        showNotification(
          dbConfig.enabled 
            ? "Supabase Config Saved! Querying database..." 
            : "Switched to standard Local Sandboxed database.",
          "success"
        );
        onRefresh();
      } else {
        showNotification(resData.error || "Failed to update configuration", "error");
      }
    } catch (err) {
      showNotification("Error communicating with configuration API", "error");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showNotification("Please specify a course title.", "error");
      return;
    }
    setSubmittingCourse(true);
    const success = await onAddCourse(newTitle, newProgress, newIconName);
    setSubmittingCourse(false);
    if (success) {
      showNotification(`"${newTitle}" added to syllabus.`, "success");
      setNewTitle("");
      setNewProgress(50);
      setNewIconName("Cpu");
      setFormOpen(false);
    } else {
      showNotification("Failed to add course. Make sure the schema matches.", "error");
    }
  };

  return (
    <div id="supabase-sync-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Toast Notification Container */}
      {notify && (
        <div id="toast-notification" className="fixed top-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-xl border shadow-xl flex items-center gap-3 backdrop-blur-md max-w-sm ${
            notify.type === "success" 
              ? "bg-emerald-950/90 text-emerald-300 border-emerald-800" 
              : notify.type === "error"
              ? "bg-red-950/90 text-red-300 border-red-800"
              : "bg-zinc-900/90 text-zinc-300 border-zinc-800"
          }`}>
            {notify.type === "success" ? <Check size={18} /> : <AlertTriangle size={18} />}
            <span className="text-sm font-semibold">{notify.message}</span>
          </div>
        </div>
      )}

      {/* COLUMN 1: CONNECTOR STATUS / SETUP */}
      <section className="bg-zinc-950 border border-zinc-850/80 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none" />
        
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-medium text-sm text-zinc-300 flex items-center gap-2">
              <Database size={16} className="text-indigo-400" />
              Service Connector
            </h3>
            
            <button
              onClick={onRefresh}
              className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              title="Refresh connection status"
            >
              <RefreshCw size={12} className="animate-hover" />
            </button>
          </div>

          {/* Integrated state display */}
          <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-850 mb-4">
            <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1">
              ACTIVE DATABASE SOURCE
            </span>
            <div className="flex items-center gap-2.5">
              <span className={`w-2.5 h-2.5 rounded-full ${fetchError ? "bg-amber-500" : "bg-emerald-500"}`} />
              <strong className="text-sm text-zinc-200 uppercase font-mono">
                {fetchSource}
              </strong>
            </div>

            {fetchError ? (
              <div className="mt-3 p-2.5 rounded-xl bg-amber-950/30 border border-amber-900/30 text-amber-400 text-xs flex gap-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <p className="leading-relaxed font-sans">{fetchError}</p>
              </div>
            ) : (
              <p className="text-xs text-zinc-500 mt-2 font-mono">
                ✓ Connection operating normal. Sandbox files up to date.
              </p>
            )}
          </div>

          <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
            By default, this student dashboard is **pre-seeded with premium mock data** maintained on a local JSON file store. Connect your own Supabase project in real time below.
          </p>
        </div>

        {/* Quick Seeding Actions */}
        <div className="space-y-2 pt-4 border-t border-zinc-900">
          <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1">
            SEED / DATABASE RESET OPTIONS
          </span>
          <button
            id="reset-db-template-btn"
            onClick={() => {
              onResetDatabase();
              showNotification("Database reset to template row courses.", "success");
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white transition-all shadow-md"
          >
            <RefreshCw size={13} /> Reset Mock Database Rows
          </button>
        </div>
      </section>

      {/* COLUMN 2: CUSTOM COURSE CREATOR */}
      <section className="bg-zinc-950 border border-zinc-850/80 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 to-transparent pointer-events-none" />
        
        <div className="w-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-medium text-sm text-zinc-300 flex items-center gap-2">
              <Plus size={16} className="text-purple-400" />
              Syllabus Engine
            </h3>
          </div>

          <form onSubmit={handleCreateCourse} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1.5">
                Course Title
              </label>
              <input
                id="form-title-input"
                type="text"
                placeholder="e.g., Advanced CSS Grid Masterclass"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full py-2 px-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors font-sans"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1.5 flex justify-between">
                <span>Progress Percentage</span>
                <span className="text-zinc-400 font-mono">{newProgress}%</span>
              </label>
              <input
                id="form-progress-slider"
                type="range"
                min="0"
                max="100"
                value={newProgress}
                onChange={(e) => setNewProgress(parseInt(e.target.value))}
                className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-2">
                Card Icon style
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { name: "Cpu", label: "React Core", icon: Cpu },
                  { name: "Sparkles", label: "Motion", icon: Sparkles },
                  { name: "Database", label: "Supabase DB", icon: Database },
                  { name: "LayoutGrid", label: "Tailwind UI", icon: LayoutGrid },
                ].map((iconOpt) => {
                  const Icon = iconOpt.icon;
                  const isSelected = newIconName === iconOpt.name;
                  return (
                    <button
                      id={`icon-choice-${iconOpt.name}`}
                      type="button"
                      key={iconOpt.name}
                      onClick={() => setNewIconName(iconOpt.name)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center ${
                        isSelected
                          ? "bg-indigo-950/40 border-indigo-500 text-indigo-400 font-bold"
                          : "bg-zinc-900/40 border-zinc-850 hover:border-zinc-800 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      <Icon size={14} />
                      <span className="text-[9px] font-mono whitespace-nowrap">{iconOpt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              id="form-submit-course-btn"
              type="submit"
              disabled={submittingCourse}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/10 cursor-pointer hover:scale-[1.01] transition-all duration-200 mt-2"
            >
              {submittingCourse ? "Saving..." : "Add Course to Dashboard"}
            </button>
          </form>
        </div>
      </section>

      {/* COLUMN 3: REAL SUPABASE CONNECTION CONFIG */}
      <section className="bg-zinc-950 border border-zinc-850/80 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/5 to-transparent pointer-events-none" />
        
        <div className="w-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-medium text-sm text-zinc-300 flex items-center gap-2">
              <Settings size={16} className="text-amber-400" />
              Supabase Hookup
            </h3>
            
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Enable</span>
              <input
                id="supabase-enable-toggle"
                type="checkbox"
                checked={dbConfig.enabled}
                onChange={(e) => setDbConfig({ ...dbConfig, enabled: e.target.checked })}
                className="sr-only peer"
              />
              <button
                type="button"
                onClick={() => setDbConfig({ ...dbConfig, enabled: !dbConfig.enabled })}
                className={`relative w-8 h-4.5 rounded-full transition-colors flex items-center px-0.5 ${
                  dbConfig.enabled ? "bg-amber-500" : "bg-zinc-850"
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 bg-white rounded-full transition-transform shadow-sm transform ${
                    dbConfig.enabled ? "translate-x-3.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4">
            <p className="text-xs text-zinc-500 leading-relaxed font-sans mb-2">
              If enabled, our backend will run a dynamic query using Supabase SDK on your database's <code className="text-amber-500 bg-zinc-900 px-1 py-0.5 rounded font-mono">courses</code> table automatically.
            </p>

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1.5">
                Supabase API URL
              </label>
              <input
                id="supabase-url-input"
                type="url"
                placeholder="https://your-proj.supabase.co"
                value={dbConfig.supabaseUrl}
                disabled={!dbConfig.enabled}
                onChange={(e) => setDbConfig({ ...dbConfig, supabaseUrl: e.target.value })}
                className="w-full py-2 px-3 bg-zinc-900/60 border border-zinc-800 disabled:opacity-50 rounded-xl text-xs text-zinc-300 placeholder-zinc-700 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block mb-1.5">
                Anon / Public API Key
              </label>
              <input
                id="supabase-anon-key-input"
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5..."
                value={dbConfig.supabaseAnonKey}
                disabled={!dbConfig.enabled}
                onChange={(e) => setDbConfig({ ...dbConfig, supabaseAnonKey: e.target.value })}
                className="w-full py-2 px-3 bg-zinc-900/60 border border-zinc-800 disabled:opacity-50 rounded-xl text-xs text-zinc-300 placeholder-zinc-700 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              id="save-supabase-config-btn"
              type="submit"
              disabled={saveLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs font-semibold transition"
            >
              {saveLoading ? "Saving..." : "Save Connection Settings"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
