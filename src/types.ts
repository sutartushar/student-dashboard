export interface Course {
  id: string;
  title: string;
  progress: number;
  icon_name: string;
  created_at: string;
}

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  enabled: boolean;
}

export type SidebarTab = "dashboard" | "courses" | "activity" | "supabase" | "settings";

export interface StudentProfile {
  name: string;
  avatar: string;
  streak: number;
  completedHrs: number;
  xp: number;
}
