"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const localeFromPath = (pathname: string) => {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en";
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es";
  return "pt-PT";
};

const skipLabels: Record<string, string> = {
  "pt-PT": "Saltar para o conteúdo",
  en: "Skip to content",
  es: "Saltar al contenido",
};

/** Declares the document's language and offers the skip link in it. */
export function DocumentLanguage({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <a className="skip-link" href="#main-content">
      {skipLabels[lang] ?? skipLabels.en}
    </a>
  );
}

export function LocaleDocument() {
  const pathname = usePathname();
  // Invite pages follow the reader's phone, not the path: each one renders
  // its own <DocumentLanguage>.
  if (/^\/[ce]\//.test(pathname)) return null;
  return <DocumentLanguage lang={localeFromPath(pathname)} />;
}
