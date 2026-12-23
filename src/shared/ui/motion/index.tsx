import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";

/** Кривая без отскока: быстро начинается, мягко останавливается */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Шкала, которая заполняется, когда до неё доскроллили, и плавно меняет значение */
export const Meter = ({
  value,
  delay = 0,
  track = "bg-slate-200",
  fill = "bg-brand-600",
  className = "h-2",
}: {
  /** 0–100 */
  value: number;
  delay?: number;
  track?: string;
  fill?: string;
  className?: string;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <span ref={ref} aria-hidden="true" className={`block overflow-hidden ${track} ${className}`}>
      <motion.span
        className={`block h-full w-full origin-left ${fill}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: seen ? value / 100 : 0 }}
        transition={{ duration: 0.8, delay, ease: EASE }}
      />
    </span>
  );
};

/** Число, которое досчитывает до значения. Программы чтения с экрана сразу слышат итог */
export const CountUp = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true });

  useEffect(() => {
    if (!seen || !ref.current) return;
    const write = (v: number) => {
      shown.current = v;
      if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
    };
    if (still) {
      write(value);
      return;
    }
    const run = animate(shown.current, value, { duration: 0.9, ease: EASE, onUpdate: write });
    return () => run.stop();
  }, [seen, value, suffix, still]);

  return (
    <span className="tabular-nums">
      <span ref={ref} aria-hidden="true">{`0${suffix}`}</span>
      <span className="sr-only">{`${value}${suffix}`}</span>
    </span>
  );
};
