"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const syncTheme = (mode: "light" | "dark") => {
      setTheme(mode);
      if (mode === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    const saved = localStorage.getItem("vaylo-theme") as "light" | "dark" | null;
    syncTheme(saved === "dark" ? "dark" : "light");

    const onThemeChange = (event: Event) => {
      const next = (event as CustomEvent<"light" | "dark">).detail;
      if (next === "dark" || next === "light") {
        syncTheme(next);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "vaylo-theme") {
        syncTheme(event.newValue === "dark" ? "dark" : "light");
      }
    };

    window.addEventListener("vaylo-theme-change", onThemeChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("vaylo-theme-change", onThemeChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("vaylo-theme", next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.dispatchEvent(new CustomEvent("vaylo-theme-change", { detail: next }));
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className="gap-2 border-border bg-surface text-text-primary hover:bg-surface-elevated rounded-xl transition-all shadow-sm"
      title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
    >
      {theme === "dark" ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-semibold">Dark</span>
        </>
      )}
    </Button>
  );
}
