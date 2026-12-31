"use client";

import { useEffect, useState } from "react";
import { localePath, type SiteCopy, type Locale } from "@/lib/site-i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export function Nav({
  locale,
  copy,
}: {
  locale: Locale;
  copy: SiteCopy["nav"];
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "fixed top-3 left-3 right-3 z-50 mx-auto flex max-w-6xl items-center justify-between rounded-full px-3 py-2 transition-all duration-300",
        scrolled
          ? "bg-[color:var(--color-ink-900)]/80 backdrop-blur-xl border border-[color:var(--color-border)] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
          : "bg-transparent border border-transparent",
      ].join(" ")}
    >
      <a href="#top" className="flex items-center gap-2 pl-2" aria-label={copy.homeLabel}>
        <Logo className="h-9 w-auto" />
        <span className="font-display text-lg tracking-[0.18em] text-white">FLOWTR</span>
      </a>

      <nav className="hidden md:flex items-center gap-5 whitespace-nowrap lg:gap-8 font-medium text-sm text-[color:var(--color-fg-muted)]">
        <a href="#o-que-e" className="hidden hover:text-white transition-colors lg:inline">{copy.what}</a>
        <a href="#como-joga" className="hover:text-white transition-colors">{copy.how}</a>
        <a href="#em-accao" className="hover:text-white transition-colors">{copy.action}</a>
        <a href="#faq" className="hover:text-white transition-colors">{copy.faq}</a>
        <a href={localePath(locale, "/clubes")} className="hover:text-white transition-colors">{copy.clubs}</a>
      </nav>

      <div className="flex items-center gap-2">
        <LanguageSwitcher locale={locale} />
        <a
          href="#waitlist"
          className="btn btn-primary nav-launch-cta !h-11 !px-4 !text-[12px] min-[560px]:!px-5 min-[560px]:!text-[13px]"
        >
          {copy.notify}
        </a>
      </div>
    </header>
  );
}
