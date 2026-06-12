import { motion } from "motion/react";
import * as Icons from "lucide-react";
import { Course } from "../types";

interface CourseCardProps {
  key?: string | number;
  course: Course;
  index: number;
  onUpdateProgress?: (id: string, newProgress: number) => void;
  onDeleteCourse?: (id: string) => void;
}

export default function CourseCard({
  course,
  index,
  onUpdateProgress,
  onDeleteCourse,
}: CourseCardProps) {
  // Map our icon_name text to an actual Lucide Icon Component dynamically
  const getIcon = (name: string) => {
    const IconComponent = (Icons as any)[name];
    if (IconComponent) {
      return <IconComponent size={20} className="relative z-10 text-white" />;
    }
    return <Icons.BookOpen size={20} className="relative z-10 text-white" />;
  };

  // Determine specific mesh class based on icon_name
  const getMeshClass = (name: string) => {
    switch (name.toLowerCase()) {
      case "cpu":
        return "gradient-mesh-cpu";
      case "sparkles":
        return "gradient-mesh-sparkles";
      case "database":
        return "gradient-mesh-database";
      case "layoutgrid":
      case "layout":
        return "gradient-mesh-layout";
      default:
        return "gradient-mesh-fallback";
    }
  };

  // Determine accent color
  const getAccentColor = (name: string) => {
    switch (name.toLowerCase()) {
      case "cpu":
        return "bg-blue-500 shadow-blue-500/20";
      case "sparkles":
        return "bg-pink-500 shadow-pink-500/20";
      case "database":
        return "bg-emerald-500 shadow-emerald-500/20";
      case "layoutgrid":
      case "layout":
        return "bg-amber-500 shadow-amber-500/20";
      default:
        return "bg-indigo-500 shadow-indigo-500/20";
    }
  };

  const getBorderGlow = (name: string) => {
    switch (name.toLowerCase()) {
      case "cpu":
        return "group-hover:border-blue-500/45 shadow-blue-500/5";
      case "sparkles":
        return "group-hover:border-pink-500/45 shadow-pink-500/5";
      case "database":
        return "group-hover:border-emerald-500/45 shadow-emerald-500/5";
      case "layoutgrid":
      case "layout":
        return "group-hover:border-amber-500/45 shadow-amber-500/5";
      default:
        return "group-hover:border-indigo-500/45 shadow-indigo-500/5";
    }
  };

  return (
    <motion.article
      id={`course-card-${course.id}`}
      whileHover={{ scale: 1.018 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative col-span-1 border border-zinc-850/80 bg-zinc-950/90 rounded-2xl p-5 overflow-hidden group flex flex-col justify-between min-h-[175px] hover:shadow-2xl transition-all duration-300 ${getBorderGlow(course.icon_name)}`}
    >
      {/* Background visual graphics - dynamic premium abstract gradient mesh & subtle noise texture mapping */}
      <div className={`absolute inset-0 z-0 opacity-50 duration-700 transition-opacity group-hover:opacity-100 ${getMeshClass(course.icon_name)}`} />
      <div className="absolute inset-0 bg-zinc-950/20 group-hover:bg-transparent duration-500 transition-colors z-0" />
      <div className="absolute inset-0 bg-grid-grid-glow grain-overlay pointer-events-none" />

      {/* Card Header: Icon & Control Quick-Actions */}
      <div className="relative z-10 flex items-start justify-between w-full">
        <div className={`p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 shadow-lg ${getAccentColor(course.icon_name)}`}>
          {getIcon(course.icon_name)}
        </div>
        
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {onUpdateProgress && (
            <button
              id={`btn-increment-progress-${course.id}`}
              title="Add progress"
              onClick={() => onUpdateProgress(course.id, Math.min(100, course.progress + 5))}
              className="p-1 px-1.5 bg-zinc-900 hover:bg-zinc-800 rounded text-[10px] font-mono border border-zinc-800 text-zinc-400 hover:text-white"
            >
              +5%
            </button>
          )}
          {onDeleteCourse && (
            <button
              id={`btn-delete-${course.id}`}
              title="Delete course"
              onClick={() => onDeleteCourse(course.id)}
              className="p-1 bg-zinc-900 hover:bg-red-950/60 rounded text-[10px] font-mono border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-900/40"
            >
              <Icons.Trash2 size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Card Body: Title */}
      <div className="relative z-10 mt-4 mb-2">
        <h3 className="font-display font-semibold text-base text-zinc-100 group-hover:text-white tracking-tight leading-snug line-clamp-2">
          {course.title}
        </h3>
      </div>

      {/* Card Footer: Progress Indicators and Custom Anim Bar */}
      <div className="relative z-10 w-full mt-2">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-1.5">
          <span className="uppercase tracking-wider text-[9px] text-zinc-500">Progress</span>
          <span className="font-bold text-zinc-200 group-hover:text-white transition-colors">{course.progress}%</span>
        </div>

        {/* Progress bar with smooth width loading from 0 to value */}
        <div className="w-full h-1.5 rounded-full bg-zinc-900/80 border border-zinc-800/40 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${getAccentColor(course.icon_name)}`}
            initial={{ width: 0 }}
            animate={{ width: `${course.progress}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.article>
  );
}
