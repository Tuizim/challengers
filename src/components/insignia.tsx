import {
  BookOpen, Brain, CalendarCheck, Camera, Castle, ChefHat, Clover, Crosshair, Drama, Dumbbell, Flame, Footprints, Gamepad2,
  Goal, Laugh, Leaf, Lock, Mountain, Music, Palette, Puzzle, Scale, Shirt, Waves, Wind, Zap, type LucideIcon,
} from "lucide-react";
import { CATEGORIES, insigniaName, type Category } from "@/lib/game";

const ICONS: Record<string, LucideIcon> = {
  BookOpen, Brain, CalendarCheck, Camera, Castle, ChefHat, Clover, Crosshair, Drama, Dumbbell, Flame, Footprints, Gamepad2,
  Goal, Laugh, Leaf, Mountain, Music, Palette, Puzzle, Scale, Shirt, Waves, Wind, Zap,
};

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = ICONS[CATEGORIES[category].icon];
  return <Icon className={className} aria-hidden />;
}

/** Insígnia oficial da categoria: emblema hexagonal com a cor da categoria. */
export function Insignia({
  category,
  earned = true,
  size = 56,
  animate = false,
  title,
}: {
  category: Category;
  earned?: boolean;
  size?: number;
  animate?: boolean;
  title?: string;
}) {
  const { color } = CATEGORIES[category];
  const id = `g-${category}-${earned ? 1 : 0}`;
  const Icon = ICONS[CATEGORIES[category].icon];
  return (
    <div
      className={`relative inline-grid shrink-0 place-items-center ${animate ? "animate-badge-pop" : ""}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={title ?? `${insigniaName(category)}${earned ? " (conquistada)" : " (não conquistada)"}`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={earned ? color : "#2c2925"} stopOpacity={earned ? 1 : 0.9} />
            <stop offset="1" stopColor={earned ? "#0d0c0b" : "#1a1917"} stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <polygon
          points="50,3 91,26 91,74 50,97 9,74 9,26"
          fill={`url(#${id})`}
          stroke={earned ? "#f6b93b" : "#4a453e"}
          strokeWidth={earned ? 4 : 3}
          strokeDasharray={earned ? undefined : "6 5"}
        />
        <polygon points="50,15 80,32 80,68 50,85 20,68 20,32" fill="none" stroke={earned ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.06)"} strokeWidth="1.5" />
      </svg>
      {earned ? (
        <Icon className="relative text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" style={{ width: size * 0.42, height: size * 0.42 }} aria-hidden />
      ) : (
        <Lock className="relative text-mist/50" style={{ width: size * 0.32, height: size * 0.32 }} aria-hidden />
      )}
    </div>
  );
}
