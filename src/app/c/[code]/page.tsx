import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { InviteActions } from "./InviteActions";
import { DocumentLanguage } from "@/components/LocaleDocument";
import {
  cardLanguage,
  inviteCard,
  inviteCopy,
  inviteTexts,
  meetingTime,
  readerLanguage,
} from "@/lib/invite-i18n";
import { fetchInvitePreview, isValidInviteCode } from "@/lib/invite-preview";
import { patienceWith } from "@/lib/patience";
import { OG_IMAGE, ogLocale } from "@/lib/seo";
import { localeInfo, localePath } from "@/lib/site-i18n";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/store-links";

// Override only for local end-to-end tests (the E2E build is com.flowtr.app.e2e).
const ANDROID_PACKAGE = process.env.INVITE_ANDROID_PACKAGE || "com.flowtr.app";

// The published iOS URL has a safe source default. Environment variables can
// override store destinations without requiring another release of the site.
const PUBLISHED_APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL ?? APP_STORE_URL;
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? GOOGLE_PLAY_URL;

type ChallengePageProps = {
  params: Promise<{ code: string }>;
  // `k=volta`: convite «Ir com alguém» (uma volta juntos, nunca «desafio»).
  // `l`: the language the sender uses in the app (`cardLanguage`).
  searchParams: Promise<{ k?: string | string[]; l?: string | string[] }>;
};

// Android: pass the invite through the Play install referrer so the app can read
// it after installing (Play Install Referrer API).
function withInstallReferrer(url: string, code: string) {
  const referrer = encodeURIComponent(`invite=${code}&utm_source=invite`);
  return `${url}${url.includes("?") ? "&" : "?"}referrer=${referrer}`;
}

// Opens the app when installed; otherwise Chrome follows the fallback to Play.
function androidIntentUrl(code: string, playUrl: string) {
  return (
    `intent://challenge?code=${encodeURIComponent(code)}` +
    `#Intent;scheme=flowtr;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(playUrl)};end`
  );
}

// «Abrir a Flowtr» de um convite terminado: abre a app sem convite (o app
// ignora flowtr://challenge sem código) ou segue para o Google Play.
function androidOpenAppUrl(playUrl: string) {
  return (
    `intent://challenge#Intent;scheme=flowtr;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(playUrl)};end`
  );
}

async function resolveInvite({ params, searchParams }: ChallengePageProps) {
  const { code: rawCode } = await params;
  const code = rawCode.trim();
  const { k, l } = await searchParams;
  const together = k === "volta";
  const validCode = isValidInviteCode(code);
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const preview = validCode ? await fetchInvitePreview(code, patienceWith(userAgent)) : null;
  // The page depends on who opens it, so it is never stored: reading the
  // request makes Next answer with `private, no-store`.
  const locale = readerLanguage(requestHeaders.get("accept-language"));
  // The browser tab speaks the reader's language; the card, the sender's.
  const cardLocale = cardLanguage(preview, l);
  return {
    code,
    together,
    validCode,
    preview,
    locale,
    cardLocale,
    userAgent,
  };
}

export async function generateMetadata(props: ChallengePageProps): Promise<Metadata> {
  const { code, together, validCode, preview, locale, cardLocale } = await resolveInvite(props);
  const texts = inviteTexts[locale];
  const card = inviteCard(preview, together, cardLocale);
  // The language is part of the image's address: whoever stores it can never
  // hand it out in another one.
  const images = validCode
    ? [
        {
          url: `/c/${code}/card/${cardLocale}${together ? "?k=volta" : ""}`,
          type: "image/png",
          width: 1200,
          height: 630,
          alt: card.title,
        },
      ]
    : [{ ...OG_IMAGE, alt: card.title }];
  return {
    title: { absolute: validCode ? inviteCopy(preview, together, locale).title : texts.invalidTitle },
    description: texts.invitePitch,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: ogLocale[cardLocale],
      siteName: "Flowtr",
      ...card,
      images,
    },
    twitter: {
      card: "summary_large_image",
      ...card,
      images,
    },
  };
}

export default async function ChallengePage(props: ChallengePageProps) {
  const { code, together, validCode, preview, locale, userAgent } = await resolveInvite(props);
  const texts = inviteTexts[locale];

  // Best-effort UA sniff (works inside the WhatsApp in-app browser too) to show
  // a single primary action.
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
  const isAndroid = !isIOS && /Android/i.test(userAgent);

  const inviteUrl = `https://flowtr.app/c/${code}`;
  const playUrl = PLAY_STORE_URL ? withInstallReferrer(PLAY_STORE_URL, code) : "";
  const { title, subtitle } = inviteCopy(preview, together, locale);
  const when = meetingTime(preview, locale);

  const desktopStores = [
    PUBLISHED_APP_STORE_URL
      ? { label: texts.appStore, href: PUBLISHED_APP_STORE_URL }
      : null,
    playUrl ? { label: texts.googlePlay, href: playUrl } : null,
  ].filter((s): s is { label: string; href: string } => s !== null);

  const waitlist = (
    <Link className="btn btn-primary mt-8" href={`${localePath(locale)}#waitlist`}>
      {texts.waitlist}
    </Link>
  );

  // Convite terminado (ou que já não existe): nada de «Aceitar o convite» nem
  // de convite copiado; só abrir a app ou ir à loja.
  const closed = preview != null && !preview.active;
  const openAppHref =
    isAndroid && PLAY_STORE_URL
      ? androidOpenAppUrl(PLAY_STORE_URL)
      : isIOS && PUBLISHED_APP_STORE_URL
        ? PUBLISHED_APP_STORE_URL
        : null;

  let actions = waitlist;
  if (closed && openAppHref) {
    actions = (
      <a className="btn btn-primary btn-fit mt-8 w-full sm:w-auto sm:min-w-80" href={openAppHref}>
        {texts.openApp}
      </a>
    );
  } else if (closed && !isAndroid && !isIOS && desktopStores.length > 0) {
    actions = <InviteActions platform="desktop" texts={texts} stores={desktopStores} />;
  } else if (closed) {
    actions = waitlist;
  } else if (isAndroid && playUrl) {
    actions = (
      <InviteActions
        platform="android"
        texts={texts}
        intentUrl={androidIntentUrl(code, playUrl)}
        playUrl={playUrl}
        inviteUrl={inviteUrl}
      />
    );
  } else if (isIOS && PUBLISHED_APP_STORE_URL) {
    actions = (
      <InviteActions
        platform="ios"
        texts={texts}
        appStoreUrl={PUBLISHED_APP_STORE_URL}
        appUrl={`flowtr://challenge?code=${encodeURIComponent(code)}`}
        inviteUrl={inviteUrl}
      />
    );
  } else if (!isAndroid && !isIOS && desktopStores.length > 0) {
    actions = <InviteActions platform="desktop" texts={texts} stores={desktopStores} />;
  }

  return (
    <>
      <DocumentLanguage lang={localeInfo[locale].htmlLang} />
      <main
        id="main-content"
        lang={localeInfo[locale].htmlLang}
        className="flex flex-1 items-center px-4 py-14 sm:px-6"
      >
        <article className="surface mx-auto w-full max-w-xl p-8 text-center sm:p-12">
          <p className="font-display text-sm text-coral">Flowtr</p>
          {validCode ? (
            <>
              <h1 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">{title}</h1>
              {when ? <p className="mt-4 text-xl font-semibold text-fg">{when}</p> : null}
              {subtitle ? <p className="mt-3 text-lg leading-7 text-fg-muted">{subtitle}</p> : null}
              {preview && !preview.active ? (
                <p className="mt-4 text-base font-semibold text-coral">
                  {preview.missing ? texts.missingInvite : texts.endedInvite}
                </p>
              ) : null}
              <p className="mt-5 text-lg leading-7 text-fg-muted">{texts.invitePitch}</p>
              {actions}
            </>
          ) : (
            <>
              <h1 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">
                {texts.invalidTitle}
              </h1>
              <p className="mt-5 text-lg leading-7 text-fg-muted">
                {texts.invalidInvite}
              </p>
              <Link className="btn btn-primary mt-8" href={localePath(locale)}>
                {texts.goToSite}
              </Link>
            </>
          )}
        </article>
      </main>
    </>
  );
}
