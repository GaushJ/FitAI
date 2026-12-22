import type { ComponentType } from "react";
import { BarChart3, Dumbbell, KeyRound, LayoutDashboard, Settings, Tags, type LucideIcon } from "lucide-react";
import { ActiveWorkoutNavBadge } from "@/features/workouts/components/shared/ActiveWorkoutNavBadge";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Optional live status shown after the label; renders nothing when idle. */
  badge?: ComponentType;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workouts", label: "Workouts", icon: Dumbbell, badge: ActiveWorkoutNavBadge },
  { href: "/brand-preferences", label: "Brand Preferences", icon: Tags },
  { href: "/progress", label: "Progress & Logs", icon: BarChart3 },
  { href: "/api-keys", label: "API Keys", icon: KeyRound },
  { href: "/settings", label: "Settings & Targets", icon: Settings },
];
