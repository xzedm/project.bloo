import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { MoodType } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mood colors for badges
export const moodColors: Record<MoodType, string> = {
  happy: "bg-yellow-100 text-yellow-800 border-yellow-200",
  sad: "bg-blue-100 text-blue-800 border-blue-200",
  anxious: "bg-purple-100 text-purple-800 border-purple-200",
  excited: "bg-pink-100 text-pink-800 border-pink-200",
  angry: "bg-red-100 text-red-800 border-red-200",
  neutral: "bg-gray-100 text-gray-800 border-gray-200",
  hopeful: "bg-green-100 text-green-800 border-green-200",
  stressed: "bg-orange-100 text-orange-800 border-orange-200",
};

// Mood emojis
export const moodEmojis: Record<MoodType, string> = {
  happy: "😊",
  sad: "😢",
  anxious: "😰",
  excited: "🤩",
  angry: "😠",
  neutral: "😐",
  hopeful: "🌟",
  stressed: "😫",
};

// Format date
export function formatDate(dateString: string): string {
  // Force parse as UTC if it doesn't have timezone info
  const date = new Date(
    dateString.endsWith("Z") ? dateString : dateString + "Z"
  );
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  }).format(date);
}
