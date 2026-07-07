import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-line bg-panel/70 text-stone-500">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
