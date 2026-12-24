/** Цвета блоков по кругу. Текст на них всегда тёмный (text-night) */
const TONES = ["bg-lemon", "bg-mint", "bg-peach", "bg-lilac"] as const;

export const tone = (i: number) => TONES[i % TONES.length];
