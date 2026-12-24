import {
  Briefcase,
  Calculator,
  Code,
  Database,
  GraduationCap,
  Landmark,
  LucideIcon,
  MonitorSmartphone,
  Network,
  Palette,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "dir-po": Code,
  "dir-to": Network,
  "dir-asoiu": Database,
  "dir-pi": MonitorSmartphone,
  "dir-design": Palette,
  "dir-econ": Calculator,
  "dir-mgmt": Briefcase,
  "dir-bank": Landmark,
};

/** Значок направления; у добавленных в админке — шапочка выпускника */
export const DirectionIcon = ({ id, className = "h-6 w-6" }: { id: string; className?: string }) => {
  const Icon = ICONS[id] ?? GraduationCap;
  return <Icon aria-hidden="true" className={className} />;
};
