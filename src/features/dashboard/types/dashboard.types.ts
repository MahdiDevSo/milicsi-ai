export type DashboardActivityType = "chat" | "image" | "edit";

export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  title: string;
  createdAt: string;
  href: string;
}

export interface DashboardStats {
  conversations: number;
  generatedImages: number;
  imageEdits: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: DashboardActivity[];
}
