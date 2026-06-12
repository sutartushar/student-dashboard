import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  GraduationCap, 
  LineChart, 
  Database, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  BookOpen
} from "lucide-react";
import { SidebarTab, StudentProfile } from "../types";

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  student: StudentProfile;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  student
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard" as SidebarTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "courses" as SidebarTab, label: "Manage Courses", icon: GraduationCap },
    { id: "activity" as SidebarTab, label: "Activity Tracker", icon: LineChart },
    { id: "supabase" as SidebarTab, label: "Supabase Sandbox", icon: Database },
  ];

  return (
    <>
      {/* DESKTOP & TABLET SIDEBAR */}
      <nav
        id="desktop-sidebar"
        className={`hidden md:flex flex-col border-r border-zinc-800 bg-zinc-950/80 backdrop-blur-md transition-all duration-300 relative z-30 h-screen ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
              <BookOpen size={20} className="text-white" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="font-display font-bold text-lg bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-400 bg-clip-text text-transparent"
              >
                AetherLMS
              </motion.span>
            )}
          </div>
          
          <button
            id="sidebar-toggle-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Profile Card Summary */}
        <div className={`p-4 border-b border-zinc-800/50 ${isCollapsed ? "text-center" : ""}`}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={student.avatar}
                alt={student.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover border border-zinc-700 bg-zinc-800"
              />
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-zinc-200 truncate">{student.name}</p>
                <p className="text-xs text-zinc-500 truncate font-mono uppercase tracking-wider">Student ID: #9201</p>
              </div>
            )}
          </div>
          
          {!isCollapsed && (
            <div className="mt-4 flex gap-2 items-center justify-between text-xs font-mono bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800/40">
              <div>
                <span className="text-zinc-500 block">STREAK</span>
                <span className="text-amber-400 font-bold">{student.streak} Days 🔥</span>
              </div>
              <div className="w-px h-6 bg-zinc-800"></div>
              <div>
                <span className="text-zinc-500 block">TOTAL XP</span>
                <span className="text-indigo-400 font-bold">{student.xp} pts</span>
              </div>
            </div>
          )}
        </div>

        {/* Menu Items */}
        <div className="flex-1 px-3 py-6 space-y-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left text-sm font-medium transition-all relative group ${
                  isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {/* Active highlight pill sliding using layoutId */}
                {isActive && (
                  <motion.div
                    layoutId="active-menu-highlight"
                    className="absolute inset-0 bg-gradient-to-r from-zinc-800/80 to-zinc-900/50 border border-zinc-700/50 rounded-xl"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                <span className="relative z-10 flex items-center justify-center">
                  <Icon size={18} className={isActive ? "text-indigo-400" : "text-zinc-400 group-hover:scale-110 transition-transform"} />
                </span>

                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative z-10 font-display font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
                
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 shadow-xl whitespace-nowrap z-50">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer info (Integrations & Settings status) */}
        <div className="p-4 border-t border-zinc-800/50 flex flex-col gap-2">
          {!isCollapsed ? (
            <div className="text-center">
              <span className="text-[10px] text-zinc-600 font-mono tracking-wider uppercase">
                Aether v1.2.0 • Online
              </span>
            </div>
          ) : (
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mx-auto" />
          )}
        </div>
      </nav>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        id="mobile-navigation"
        className="md:hidden fixed bottom-5 left-4 right-4 z-40 bg-zinc-950/85 backdrop-blur-md border border-zinc-800 rounded-2xl py-2 px-4 shadow-2xl flex justify-around items-center"
      >
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              id={`mobile-nav-item-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-center relative transition-colors ${
                isActive ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-mobile-highlight"
                  className="absolute inset-0 bg-zinc-900/40 border border-zinc-800/80 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                />
              )}
              <Icon size={20} />
              <span className="text-[10px] font-medium font-display tracking-tight">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
