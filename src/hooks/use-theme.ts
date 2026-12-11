import { useEffect, useState } from "react";

const STORAGE_KEY = "certifications-portal-theme";

// Storage access throws when the browser blocks site data; the theme then lasts for the visit only.
function readTheme(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveTheme(theme: "light" | "dark") {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Nothing to do: persistence is optional.
  }
}

export function useTheme() {
  // The prerendered HTML is always dark, so the saved theme is applied only after hydration.
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const savedLight = readTheme() === "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only state, unknown at build time
    setIsLight(savedLight);
    document.documentElement.classList.toggle("light", savedLight);
  }, []);

  const toggleTheme = () => {
    const nextLight = !isLight;
    setIsLight(nextLight);
    document.documentElement.classList.toggle("light", nextLight);
    saveTheme(nextLight ? "light" : "dark");
  };

  return { isLight, toggleTheme };
}
