import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

interface Course {
  id: string;
  title: string;
  progress: number;
  icon_name: string;
  created_at: string;
}

const DEFAULT_COURSES: Course[] = [
  {
    id: "uuid-1",
    title: "Advanced React Patterns & SSR",
    progress: 82,
    icon_name: "Cpu",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "uuid-2",
    title: "Framer Motion Fluid Interactions",
    progress: 45,
    icon_name: "Sparkles",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "uuid-3",
    title: "Next-Gen Database Modeling in Supabase",
    progress: 90,
    icon_name: "Database",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "uuid-4",
    title: "Tailwind CSS Layout Composition",
    progress: 15,
    icon_name: "LayoutGrid",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DB_PATH = path.join(process.cwd(), "courses-db.json");
const CONFIG_PATH = path.join(process.cwd(), "supabase-config.json");

// Helper to load courses
function loadCourses(): Course[] {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_COURSES, null, 2));
      return DEFAULT_COURSES;
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    console.error("Error loading courses:", e);
    return DEFAULT_COURSES;
  }
}

// Helper to save courses
function saveCourses(courses: Course[]) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(courses, null, 2));
  } catch (e) {
    console.error("Error saving courses:", e);
  }
}

// Helper to load Supabase Config
interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  enabled: boolean;
}

function loadSupabaseConfig(): SupabaseConfig {
  try {
    if (!fs.existsSync(CONFIG_PATH)) {
      const initial = { supabaseUrl: "", supabaseAnonKey: "", enabled: false };
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = fs.readFileSync(CONFIG_PATH, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return { supabaseUrl: "", supabaseAnonKey: "", enabled: false };
  }
}

// Helper to save Supabase Config
function saveSupabaseConfig(config: SupabaseConfig) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  } catch (e) {
    console.error("Error saving config:", e);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Get Supabase Config
  app.get("/api/supabase-config", (req, res) => {
    const config = loadSupabaseConfig();
    res.json(config);
  });

  // API Route: Save Supabase Config
  app.post("/api/supabase-config", (req, res) => {
    const { supabaseUrl, supabaseAnonKey, enabled } = req.body;
    const config = {
      supabaseUrl: supabaseUrl || "",
      supabaseAnonKey: supabaseAnonKey || "",
      enabled: !!enabled
    };
    saveSupabaseConfig(config);
    res.json({ message: "Supabase configuration updated successfully", config });
  });

  // API Route: Get courses (fetches from Supabase if enabled and configured, otherwise from local DB)
  app.get("/api/courses", async (req, res) => {
    const config = loadSupabaseConfig();
    if (config.enabled && config.supabaseUrl && config.supabaseAnonKey) {
      try {
        const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .order("created_at", { ascending: true });

        if (error) {
          throw error;
        }
        return res.json({ source: "supabase", data });
      } catch (e: any) {
        console.error("Supabase fetch failed, falling back to local database:", e.message || e);
        const localData = loadCourses();
        return res.json({
          source: "local (fallback)",
          error: e.message || "Failed to fetch from Supabase. Fell back to local storage.",
          data: localData
        });
      }
    } else {
      const localData = loadCourses();
      return res.json({ source: "local", data: localData });
    }
  });

  // API Route: Add a course (saves locally)
  app.post("/api/courses", (req, res) => {
    const { title, progress, icon_name } = req.body;
    if (!title) {
       return res.status(400).json({ error: "Title is required" });
    }
    const courses = loadCourses();
    const newCourse: Course = {
      id: Math.random().toString(36).substring(2, 11),
      title,
      progress: Math.min(100, Math.max(0, parseInt(progress) || 0)),
      icon_name: icon_name || "BookOpen",
      created_at: new Date().toISOString()
    };
    courses.push(newCourse);
    saveCourses(courses);
    res.status(201).json(newCourse);
  });

  // API Route: Update a course progression
  app.put("/api/courses/:id", (req, res) => {
    const { id } = req.params;
    const { progress, title, icon_name } = req.body;
    const courses = loadCourses();
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Course not found" });
    }
    if (progress !== undefined) courses[index].progress = Math.min(100, Math.max(0, parseInt(progress) || 0));
    if (title !== undefined) courses[index].title = title;
    if (icon_name !== undefined) courses[index].icon_name = icon_name;
    saveCourses(courses);
    res.json(courses[index]);
  });

  // API Route: Delete a course
  app.delete("/api/courses/:id", (req, res) => {
    const { id } = req.params;
    let courses = loadCourses();
    const initialLen = courses.length;
    courses = courses.filter(c => c.id !== id);
    if (courses.length === initialLen) {
      return res.status(404).json({ error: "Course not found" });
    }
    saveCourses(courses);
    res.json({ success: true, message: "Course deleted successfully" });
  });

  // API Route: Reset to defaults
  app.post("/api/courses/reset", (req, res) => {
    saveCourses(DEFAULT_COURSES);
    res.json({ message: "Successfully reset to template courses", data: DEFAULT_COURSES });
  });

  // Serve static assets out of Vite in dev and /dist in prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
