import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { InviteActions } from "../../c/[code]/InviteActions";
import { DocumentLanguage } from "@/components/LocaleDocument";
import { QrCode } from "@/components/QrCode";
import {
  cardLanguage,
  inviteTexts,
  readerLanguage,
  teamCard,
  teamFacts,
  teamTitle,
} from "@/lib/invite-i18n";
import { patienceWith } from "@/lib/patience";
import { ogLocale } from "@/lib/seo";
import { localeInfo, localePath } from "@/lib/site-i18n";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/store-links";
import { dataUrl, fetchTeamPicture, pictureVersion } from "@/lib/team-picture";
import { fetchTeamPreview, normalizeTeamCode } from "@/lib/team-preview";

// Team invites (Equipas): flowtr.app/e/<code>[?r=<inviter>][&l=<language the
// sender uses in the app, see `cardLanguage`>]. With the app
// installed the link opens it directly (universal link / app link); here we
// show the team and send people to the app or to the store. On a computer, a TV
// or a projector it is a QR code that takes this same link to everybody's phone.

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

function androidIntentUrl(code: string, inviter: string | null, playUrl: string) {
  return (
    `intent://team?code=${encodeURIComponent(code)}${inviter ? `&r=${inviter}` : ""}` +
    `#Intent;scheme=flowtr;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(playUrl)};end`
  );
}

async function resolveTeam({ params, searchParams }: TeamPageProps) {
  const { code: raw } = await params;
  const code = normalizeTeamCode(decodeURIComponent(raw));
  const { r, l } = await searchParams;
  const inviter = typeof r === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(r) ? r : null;
  const sender = typeof l === "string" && /^[A-Za-z]{2}([_-][A-Za-z]{2})?$/.test(l) ? l : null;
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const preview = code ? await fetchTeamPreview(code, patienceWith(userAgent)) : null;
  const picture = await fetchTeamPicture(preview?.imageUrl);
  // The page depends on who opens it, so it is never stored: reading the
  // request makes Next answer with `private, no-store`.
  const locale = readerLanguage(requestHeaders.get("accept-language"));
  // The browser tab speaks the reader's language; the card, the sender's.
  const cardLocale = cardLanguage(preview, l);
  return {
    code,
    inviter,
    sender,
    preview,
    picture,
    locale,
    cardLocale,
    userAgent,
  };
}

/** «Clube de corrida · 26 membros»: lines break only after a «·». */
function unbroken(facts: string) {
  return facts.replaceAll(" ", "\u00a0").replaceAll("·\u00a0", "· ");
}

export async function generateMetadata(props: TeamPageProps): Promise<Metadata> {
  const { code, preview, picture, locale, cardLocale } = await resolveTeam(props);
  const texts = inviteTexts[locale];
  const card = teamCard(preview, cardLocale);
  // A chat keeps the picture by its address, so a new one has another.
  const images =
    picture && preview?.imageUrl
      ? {
          images: [
            {
              url: `/e/${code}/card?v=${pictureVersion(preview.imageUrl)}`,
              type: "image/jpeg",
              width: 1200,
              height: 630,
              alt: card.title,
            },
          ],
        }
      : {};
  return {
    title: { absolute: code ? teamTitle(preview, locale) : texts.invalidTitle },
    description: texts.teamPitch,
    robots: { index: false, follow: false },
    openGraph: { type: "website", locale: ogLocale[cardLocale], siteName: "Flowtr", ...card, ...images },
    twitter: { card: picture ? "summary_large_image" : "summary", ...card, ...images },
  };
}

export default async function TeamInvitePage(props: TeamPageProps) {
  const { code, inviter, sender, preview, picture, locale, userAgent } = await resolveTeam(props);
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
  // The same link, whole: who sent it and their language too.
  const qrUrl = sender ? `${inviteUrl}${inviter ? "&" : "?"}l=${sender}` : inviteUrl;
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
        intentUrl={androidIntentUrl(code, inviter, playUrl)}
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
    actions = <InviteActions platform="desktop" texts={texts} stores={desktopStores} hint={false} />;
  }

  // A phone has the button. A screen this wide has people in front of it with theirs,
  // even if it says it is an Android: TVs do (960 × 540 points), and tablets. On one
  // that is lower than the page the code stays where it is all seen (sticky).
  const onPhone = /iPhone|iPod/i.test(userAgent) || (isAndroid && /Mobile/i.test(userAgent));
  const qr = missing || onPhone ? null : (
    <figure
      className={`${isIOS || isAndroid ? "hidden min-[900px]:flex" : "flex"} mx-auto mt-8 w-full max-w-sm flex-col items-center min-[900px]:col-start-2 min-[900px]:row-span-2 min-[900px]:row-start-1 min-[900px]:mt-0 min-[900px]:max-w-none min-[900px]:self-center min-[900px]:sticky min-[900px]:inset-y-6`}
    >
      <QrCode
        text={qrUrl}
        label={`flowtr.app/e/${code}`}
        locale={locale}
        className="h-auto w-full rounded-2xl min-[900px]:max-w-[64vh]"
      />
      <figcaption className="mt-4 text-lg font-semibold leading-7 text-fg lg:text-2xl lg:leading-9">
        {texts.scanTeam}
      </figcaption>
    </figure>
  );

  return (
    <>
      <DocumentLanguage lang={lang} />
      <main id="main-content" lang={lang} className="flex flex-1 items-center px-4 py-14 sm:px-6 lg:py-6">
        <article
          className={`surface mx-auto w-full max-w-xl p-8 text-center sm:p-12 ${
            qr
              ? "min-[900px]:grid min-[900px]:max-w-[min(92vw,1800px)] min-[900px]:grid-cols-2 min-[900px]:gap-x-12 min-[900px]:p-8 lg:p-10"
              : ""
          }`}
        >
          <div className="min-w-0 min-[900px]:self-end">
            <p className="font-display text-sm text-coral">Flowtr · {texts.teams}</p>
            {picture ? (
              <Image
                src={dataUrl(picture)}
                alt=""
                width={160}
                height={160}
                unoptimized
                loading="eager"
                className="mx-auto mt-5 size-28 rounded-3xl border border-white/15 sm:size-32 min-[900px]:size-[clamp(5rem,19vh,13rem)]"
              />
            ) : null}
            {preview && !missing && preview.name ? (
              <>
                <h1 className={`font-display text-2xl leading-tight sm:text-3xl ${picture ? "mt-5" : "mt-3"}`}>
                  {texts.joinTeamTitle}
                </h1>
                {/* The team's name exactly as it was written: never upper-cased. */}
                <p className="mt-2 text-4xl font-bold leading-tight normal-case text-fg [overflow-wrap:anywhere] sm:text-5xl min-[900px]:text-[clamp(1.75rem,6.5vh,4.5rem)]">
                  {preview.name}
                </p>
              </>
            ) : (
              <h1 className="font-display mt-3 text-3xl leading-tight sm:text-5xl">{teamTitle(preview, locale)}</h1>
            )}
            {preview && !missing ? (
              <p className="mt-4 text-xl font-semibold text-fg xl:text-2xl">{unbroken(teamFacts(preview, locale))}</p>
            ) : null}
            {missing ? (
              <p className="mt-4 text-base font-semibold text-coral">{texts.missingTeam}</p>
            ) : null}
          </div>
          {qr}
          <div className="min-w-0">
            <p className="mt-5 text-lg leading-7 text-fg-muted xl:text-xl xl:leading-8">{texts.teamPitch}</p>
            {!missing ? (
              <p className="mt-4 text-base text-fg-muted lg:text-2xl 2xl:text-4xl">
                {texts.teamCode} <span className="font-display tracking-widest text-fg">{code}</span>
              </p>
            ) : null}
            {actions}
          </div>
        </article>
      </main>
    </>
  );
}
