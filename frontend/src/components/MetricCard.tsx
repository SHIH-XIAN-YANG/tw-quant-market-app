import clsx from "clsx";

interface MetricCardProps {
  label: string;
  value: string;
  meta?: string;
  tone?: "neutral" | "gain" | "loss" | "brass" | "teal";
}

const toneMap = {
  neutral: "text-ink",
  gain: "text-gain",
  loss: "text-loss",
  brass: "text-brass",
  teal: "text-teal",
};

export function MetricCard({ label, value, meta, tone = "neutral" }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-line bg-panel p-4 shadow-soft">
      <div className="text-xs font-medium uppercase tracking-[0.08em] text-stone-500">{label}</div>
      <div className={clsx("mt-2 text-2xl font-semibold", toneMap[tone])}>{value}</div>
      {meta ? <div className="mt-1 text-sm text-stone-500">{meta}</div> : null}
    </div>
  );
}
