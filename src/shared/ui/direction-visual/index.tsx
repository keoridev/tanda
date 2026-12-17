import React from "react";
import { useTandaConfigStore } from "~entities/tanda-config";

/** Рисунок направления: простая картинка на светлом фоне, без декора */
export const DirectionVisual: React.FC<{
  id: string;
  code?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}> = ({ id, size = "md", className = "" }) => {
  const image = useTandaConfigStore(
    (s) => s.faculties.find((f) => f.id === id)?.image,
  );
  const box =
    size === "sm"
      ? "h-14 w-14 rounded-xl p-1.5"
      : size === "lg"
        ? "aspect-square w-full max-w-[200px] rounded-2xl p-4"
        : "h-36 w-full p-4";
  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-slate-50 ${box} ${className}`}
    >
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
};
