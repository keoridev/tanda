import React from "react";
import {
  Sparkles,
  Eye,
  Brain,
  BarChart3,
  Settings,
  Target,
  Code2,
  Database,
  Palette,
  Rocket,
  Layers,
  ShieldCheck,
  Cpu,
  Globe,
  Users,
  Lightbulb,
  Compass,
  Terminal,
  Briefcase,
  GraduationCap,
} from "lucide-react";

export const SKILL_ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Sparkles,
  Eye,
  Brain,
  BarChart3,
  Settings,
  Target,
  Code2,
  Database,
  Palette,
  Rocket,
  Layers,
  ShieldCheck,
  Cpu,
  Globe,
  Users,
  Lightbulb,
  Compass,
  Terminal,
  Briefcase,
  GraduationCap,
};

export const AVAILABLE_ICON_NAMES = Object.keys(SKILL_ICON_MAP);

export const renderSkillIcon = (
  iconName: string,
  size = 20,
  className?: string,
): React.ReactNode => {
  const IconComponent = SKILL_ICON_MAP[iconName] || Sparkles;
  return <IconComponent size={size} className={className} />;
};
