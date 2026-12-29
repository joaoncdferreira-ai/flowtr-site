import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { InviteActions } from "../../c/[code]/InviteActions";
import { DocumentLanguage } from "@/components/LocaleDocument";
import {
  cardLanguage,
  inviteTexts,
  readerLanguage,
  teamCard,
  teamFacts,
  teamTitle,
} from "@/lib/invite-i18n";
import { ogLocale } from "@/lib/seo";
import { localeInfo, localePath } from "@/lib/site-i18n";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/store-links";
import { fetchTeamPreview, normalizeTeamCode } from "@/lib/team-preview";

// Team invites (Equipas): flowtr.app/e/<code>[?r=<inviter>][&l=<language the
// sender uses in the app, see `cardLanguage`>]. With the app
// installed the link opens it directly (universal link / app link); here we
// show the team and send people to the app or to the store.

// Override only for local end-to-end tests (the E2E build is com.flowtr.app.e2e).
const ANDROID_PACKAGE = process.env.INVITE_ANDROID_PACKAGE || "com.flowtr.app";
const PUBLISHED_APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL ?? APP_STORE_URL;
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? GOOGLE_PLAY_URL;

type TeamPageProps = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ r?: string | string[]; l?: string | string[] }>;
};

// Android: the team code travels in the Play install referrer, so the app
// opens the team right after installing.
function withTeamReferrer(url: string, code: string) {
  const referrer = encodeURIComponent(`team=${code}&utm_source=team_invite`);
  return `${url}${url.includes("?") ? "&" : "?"}referrer=${referrer}`;
}

function androidIntentUrl(code: string, playUrl: string) {
  return (
    `intent://team?code=${encodeURIComponent(code)}` +
    `#Intent;scheme=flowtr;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(playUrl)};end`
  );
}

async function resolveTeam({ params, searchParams }: TeamPageProps) {
  const { code: raw } = await params;
  const code = normalizeTeamCode(decodeURIComponent(raw));
  const { r, l } = await searchParams;
  const inviter = typeof r === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(r) ? r : null;
  const preview = code ? await fetchTeamPreview(code) : null;
  const requestHeaders = await headers();
  // The page depends on who opens it, so it is never stored: reading the
  // request makes Next answer with `private, no-store`.
  const locale = readerLanguage(requestHeaders.get("accept-language"));
  // The browser tab speaks the reader's language; the card, the sender's.
  const cardLocale = cardLanguage(preview, l);
  return {
    code,
    inviter,
    preview,
    locale,
    cardLocale,
    userAgent: requestHeaders.get("user-agent") ?? "",
  };
}

/** «Clube de corrida · 26 membros»: lines break only after a «·». */
function unbroken(facts: string) {
  return facts.replaceAll(" ", "\u00a0").replaceAll("·\u00a0", "· ");
}

export async function generateMetadata(props: TeamPageProps): Promise<Metadata> {
  const { code, preview, locale, cardLocale } = await resolveTeam(props);
  const texts = inviteTexts[locale];
  const card = teamCard(preview, cardLocale);
  return {
    title: { absolute: code ? teamTitle(preview, locale) : texts.invalidTitle },
    description: texts.teamPitch,
    robots: { index: false, follow: false },
    openGraph: { type: "website", locale: ogLocale[cardLocale], siteName: "Flowtr", ...card },
    twitter: { card: "summary", ...card },
  };
}

export default async function TeamInvitePage(props: TeamPageProps) {
  const { code, inviter, preview, locale, userAgent } = await resolveTeam(props);
  const texts = inviteTexts[locale];
  const lang = localeInfo[locale].htmlLang;
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
  const isAndroid = !isIOS && /Android/i.test(userAgent);

  if (!code) {
    return (
      <>
        <DocumentLanguage lang={lang} />
        <main id="main-content" lang={lang} className="flex flex-1 items-center px-4 py-14 sm:px-6">
          <article className="surface mx-auto w-full max-w-xl p-8 text-center sm:p-12">
            <p className="font-display text-sm text-coral">Flowtr</p>
            <h1 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">{texts.invalidTitle}</h1>
            <p className="mt-5 text-lg leading-7 text-fg-muted">{texts.invalidTeam}</p>
            <Link className="btn btn-primary mt-8" href={localePath(locale)}>
              {texts.goToSite}
            </Link>
          </article>
        </main>
      </>
    );
  }

  const inviteUrl = `https://flowtr.app/e/${code}${inviter ? `?r=${inviter}` : ""}`;
  const playUrl = PLAY_STORE_URL ? withTeamReferrer(PLAY_STORE_URL, code) : "";
  const missing = preview?.missing === true;
  const desktopStores = [
    PUBLISHED_APP_STORE_URL ? { label: texts.appStore, href: PUBLISHED_APP_STORE_URL } : null,
    playUrl ? { label: texts.googlePlay, href: playUrl } : null,
  ].filter((s): s is { label: string; href: string } => s !== null);

  let actions = (
    <Link className="btn btn-primary mt-8" href={localePath(locale)}>
      {texts.meetFlowtr}
    </Link>
  );
  if (!missing && isAndroid && playUrl) {
    actions = (
      <InviteActions
        platform="android"
        texts={texts}
        intentUrl={androidIntentUrl(code, playUrl)}
        playUrl={playUrl}
        inviteUrl={inviteUrl}
        acceptLabel={texts.joinTeam}
      />
    );
  } else if (!missing && isIOS && PUBLISHED_APP_STORE_URL) {
    actions = (
      <InviteActions
        platform="ios"
        texts={texts}
        appStoreUrl={PUBLISHED_APP_STORE_URL}
        appUrl={`flowtr://team?code=${encodeURIComponent(code)}${inviter ? `&r=${inviter}` : ""}`}
        inviteUrl={inviteUrl}
        openLabel={texts.openTeam}
      />
    );
  } else if (!missing && desktopStores.length > 0) {
    actions = <InviteActions platform="desktop" texts={texts} stores={desktopStores} />;
  }

  return (
    <>
      <DocumentLanguage lang={lang} />
      <main id="main-content" lang={lang} className="flex flex-1 items-center px-4 py-14 sm:px-6">
        <article className="surface mx-auto w-full max-w-xl p-8 text-center sm:p-12">
          <p className="font-display text-sm text-coral">Flowtr · {texts.teams}</p>
          {preview && !missing && preview.name ? (
            <>
              <h1 className="font-display mt-3 text-2xl leading-tight sm:text-3xl">{texts.joinTeamTitle}</h1>
              {/* The team's name exactly as it was written: never upper-cased. */}
              <p className="mt-2 text-4xl font-bold leading-tight normal-case text-fg sm:text-5xl">
                {preview.name}
              </p>
            </>
          ) : (
            <h1 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">{teamTitle(preview, locale)}</h1>
          )}
          {preview && !missing ? (
            <p className="mt-4 text-xl font-semibold text-fg">{unbroken(teamFacts(preview, locale))}</p>
          ) : null}
          {missing ? (
            <p className="mt-4 text-base font-semibold text-coral">{texts.missingTeam}</p>
          ) : null}
          <p className="mt-5 text-lg leading-7 text-fg-muted">{texts.teamPitch}</p>
          {!missing ? (
            <p className="mt-4 text-base text-fg-muted">
              {texts.teamCode} <span className="font-display tracking-widest text-fg">{code}</span>
            </p>
          ) : null}
          {actions}
        </article>
      </main>
    </>
  );
}
