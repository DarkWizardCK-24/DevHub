import { PROJECT_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="space-y-1.5">
      <span className="text-[13px] font-medium">Color</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Project color">
        {PROJECT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={value === color}
            aria-label={color}
            onClick={() => onChange(color)}
            className={cn("size-8 rounded-full ring-offset-2 ring-offset-surface transition-transform", value === color && "scale-110 ring-2 ring-ink")}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  );
}
