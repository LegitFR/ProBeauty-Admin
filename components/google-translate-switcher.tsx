"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "pb_language";
const SCRIPT_ID = "google-translate-script";
const DEFAULT_LANGUAGE = "en";
const ELEMENT_ID = "google_translate_element";
const INIT_ATTR = "data-gt-initialized";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
  { code: "es", label: "Spanish" },
  { code: "pt", label: "Portuguese" },
];

type GoogleTranslateInit = () => void;

declare global {
  interface Window {
    googleTranslateElementInit?: GoogleTranslateInit;
    google?: {
      translate?: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
          },
          elementId: string,
        ) => void;
      };
    };
  }
}

interface GoogleTranslateSwitcherProps {
  variant?: "floating" | "inline";
  className?: string;
}

function setGoogleTranslateCookie(language: string) {
  const value = `/en/${language}`;
  document.cookie = `googtrans=${value};path=/;`;
}

function ensureTranslateContainer() {
  let container = document.getElementById(ELEMENT_ID);
  if (!container) {
    container = document.createElement("div");
    container.id = ELEMENT_ID;
    container.style.display = "none";
    document.body.appendChild(container);
  }
  return container;
}

function applyLanguage(language: string) {
  setGoogleTranslateCookie(language);

  const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  if (!select) {
    return;
  }

  if (select.value === language) {
    return;
  }

  select.value = language;
  select.dispatchEvent(new Event("change"));
}

export function GoogleTranslateSwitcher({
  variant = "floating",
  className,
}: GoogleTranslateSwitcherProps) {
  const pathname = usePathname();
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANGUAGE;
    setLanguage(stored);
    setGoogleTranslateCookie(stored);

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) {
        return;
      }

      const container = ensureTranslateContainer();
      if (container.getAttribute(INIT_ATTR) !== "true") {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: DEFAULT_LANGUAGE,
            includedLanguages: LANGUAGES.map((lang) => lang.code).join(","),
            autoDisplay: false,
          },
          ELEMENT_ID,
        );
        container.setAttribute(INIT_ATTR, "true");
      }
      applyLanguage(stored);
    };

    ensureTranslateContainer();

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const nextLanguage = (event as CustomEvent<string>).detail;
      if (!nextLanguage) {
        return;
      }
      setLanguage(nextLanguage);
      applyLanguage(nextLanguage);
    };

    window.addEventListener("pb-language-change", handler);
    return () => window.removeEventListener("pb-language-change", handler);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANGUAGE;
    if (!stored) {
      return;
    }

    const timer = window.setTimeout(() => {
      applyLanguage(stored);
    }, 150);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLanguage = event.target.value;
    setLanguage(nextLanguage);
    localStorage.setItem(STORAGE_KEY, nextLanguage);
    applyLanguage(nextLanguage);
    window.dispatchEvent(
      new CustomEvent("pb-language-change", { detail: nextLanguage }),
    );
  };

  const containerClassName =
    variant === "inline"
      ? `flex items-center gap-2 ${className ?? ""}`.trim()
      : `fixed right-4 top-4 z-50 flex items-center gap-2 rounded-xl border bg-background/95 px-3 py-2 text-sm shadow-lg backdrop-blur ${
          className ?? ""
        }`.trim();

  const labelClassName =
    variant === "inline"
      ? "text-xs font-medium text-muted-foreground"
      : "hidden text-xs font-medium text-muted-foreground sm:inline";

  return (
    <div className={containerClassName}>
      <span className={labelClassName}>Language</span>
      <select
        className="h-8 rounded-md border bg-background px-2 text-xs font-medium focus:outline-none"
        value={language}
        onChange={handleChange}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
