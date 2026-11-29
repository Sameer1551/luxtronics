"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  SUPPORTED_LANGUAGES,
  translateText,
  type LanguageCode,
} from "@/lib/i18n";

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (englishText: string) => string;
}

const LANG_KEY = "luxtronics_language";
const LANG_EVENT = "luxtronics-language-change";

const LanguageContext = createContext<LanguageContextValue | null>(null);

function subscribeLang(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

function readLang(): LanguageCode {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(LANG_KEY);
  const valid = SUPPORTED_LANGUAGES.some((l) => l.code === stored);
  return valid ? (stored as LanguageCode) : "en";
}

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, { placeholder?: string; ariaLabel?: string }>();

function applyTranslationsToTree(root: Node, lang: LanguageCode): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const parentTag = textNode.parentElement?.tagName;
    if (
      parentTag !== "SCRIPT" &&
      parentTag !== "STYLE" &&
      parentTag !== "NOSCRIPT"
    ) {
      if (!originalTextMap.has(textNode)) {
        originalTextMap.set(textNode, textNode.nodeValue ?? "");
      }
      const original = originalTextMap.get(textNode) ?? "";
      const next = lang === "en" ? original : translateText(original, lang);
      if (textNode.nodeValue !== next) {
        textNode.nodeValue = next;
      }
    }
    node = walker.nextNode();
  }

  if (root instanceof Element || root instanceof Document) {
    const elements = (root instanceof Document ? root.body : root).querySelectorAll(
      "input[placeholder], [aria-label]"
    );
    elements.forEach((el) => {
      if (!originalAttrMap.has(el)) {
        originalAttrMap.set(el, {
          placeholder: el.getAttribute("placeholder") ?? undefined,
          ariaLabel: el.getAttribute("aria-label") ?? undefined,
        });
      }
      const orig = originalAttrMap.get(el);
      if (orig?.placeholder) {
        const nextPh =
          lang === "en"
            ? orig.placeholder
            : translateText(orig.placeholder, lang);
        if (el.getAttribute("placeholder") !== nextPh) {
          el.setAttribute("placeholder", nextPh);
        }
      }
      if (orig?.ariaLabel) {
        const nextAria =
          lang === "en"
            ? orig.ariaLabel
            : translateText(orig.ariaLabel, lang);
        if (el.getAttribute("aria-label") !== nextAria) {
          el.setAttribute("aria-label", nextAria);
        }
      }
    });
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLang,
    readLang,
    (): LanguageCode => "en"
  );

  const setLanguage = useCallback((lang: LanguageCode) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LANG_KEY, lang);
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const t = useCallback(
    (englishText: string) => translateText(englishText, language),
    [language]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    let isApplying = false;

    const run = () => {
      if (isApplying) return;
      isApplying = true;
      observer.disconnect();
      try {
        applyTranslationsToTree(document.body, language);
      } finally {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
        });
        isApplying = false;
      }
    };

    const observer = new MutationObserver(() => {
      if (language !== "en") {
        run();
      }
    });

    run();
    return () => observer.disconnect();
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}

