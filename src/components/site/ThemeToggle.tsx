import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      data-cursor={dark ? "day" : "night"}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex items-center gap-2 rounded-full border border-border px-2.5 py-1 hover:border-primary hover:text-primary",
        className,
      )}
    >
      <span className="relative h-3 w-3 rounded-full bg-foreground transition-all">
        <span
          className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-background transition-transform duration-300 ${dark ? "scale-100" : "scale-0"}`}
        />
      </span>
      {dark ? "Night" : "Day"}
    </button>
  );
}
