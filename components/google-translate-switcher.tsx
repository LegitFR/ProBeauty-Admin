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
  { code: "zh-CN", label: "简体中文" },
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

let domPatched = false;

/**
 * Google Translate replaces text nodes with <font> wrappers, so React later
 * tries to remove/insert relative to nodes that are no longer children of the
 * expected parent and throws "removeChild ... not a child of this node".
 * Make those two DOM calls tolerant of the mismatch instead of crashing.
 */
function patchDomForTranslation() {
  if (domPatched || typeof window === "undefined") {
    return;
  }
  domPatched = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(
    this: Node,
    child: T,
  ): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      // The reference node was wrapped by the translator; insert before the
      // wrapper that is actually a direct child of this node.
      let anchor: Node | null = referenceNode.parentNode;
      while (anchor && anchor.parentNode !== this) {
        anchor = anchor.parentNode;
      }
      return originalInsertBefore.call(this, newNode, anchor) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

if (typeof window !== "undefined") {
  patchDomForTranslation();
}

function getStoredLanguage() {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANGUAGE;
}

/** Inject the Google Translate widget once; safe to call repeatedly. */
function loadGoogleTranslate() {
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
    applyLanguage(getStoredLanguage());
  };

  ensureTranslateContainer();

  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src =
      "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    document.body.appendChild(script);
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
    const stored = getStoredLanguage();
    setLanguage(stored);
    setGoogleTranslateCookie(stored);

    if (stored !== DEFAULT_LANGUAGE) {
      loadGoogleTranslate();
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

    // Back to the source language: reload to get the untouched page, without
    // the translate widget.
    if (nextLanguage === DEFAULT_LANGUAGE) {
      setGoogleTranslateCookie(nextLanguage);
      window.location.reload();
      return;
    }

    applyLanguage(nextLanguage);
    loadGoogleTranslate();
    window.dispatchEvent(
      new CustomEvent("pb-language-change", { detail: nextLanguage }),
    );
  };

  // The dashboard header has its own inline switcher.
  if (variant === "floating" && pathname.startsWith("/dashboard")) {
    return null;
  }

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
        translate="no"
        aria-label={language === "zh-CN" ? "选择语言" : "Language"}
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
