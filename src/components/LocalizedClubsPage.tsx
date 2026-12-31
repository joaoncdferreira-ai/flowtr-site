import Image from "next/image";
import { ContentPage, ContentSection, StoreButtons } from "@/components/ContentPage";
import { JsonLd } from "@/components/JsonLd";
import { QrCode } from "@/components/QrCode";
import { CLUBS_EMAIL, clubsCopy, clubsScreen, SCREENS } from "@/lib/clubs-i18n";
import { absoluteUrl, htmlLang, SITE_URL } from "@/lib/seo";
import { localePath, type Locale } from "@/lib/site-i18n";

// The page for running clubs: /clubes, /en/clubs, /es/clubes. Every way to a store
// goes through /app/clubes, so that we know who came from here.

const CAMPAIGN = "/app/clubes";

export function LocalizedClubsPage({ locale }: { locale: Locale }) {
  const copy = clubsCopy[locale];
  const buttons = (
    <StoreButtons locale={locale} googlePlay={`${CAMPAIGN}?store=android`} appStore={`${CAMPAIGN}?store=ios`} />
  );
  // On a computer the app still has to get to the phone.
  const withQr = (
    <div className="flex flex-wrap items-center gap-6">
      {buttons}
      <div className="hidden items-center gap-4 lg:flex">
        <p className="max-w-40 text-right text-sm leading-5 text-fg-muted">{copy.scan}</p>
        <QrCode text={`${SITE_URL}${CAMPAIGN}`} label={`flowtr.app${CAMPAIGN}`} locale={locale} className="size-28 rounded-lg" />
      </div>
    </div>
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: absoluteUrl(localePath(locale, "/clubes")),
          inLanguage: htmlLang(locale),
          mainEntity: copy.asks.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <ContentPage
        locale={locale}
        suffix="/clubes"
        eyebrow={copy.eyebrow}
        title={copy.title}
        intro={<p>{copy.intro}</p>}
        buttons={withQr}
        buttonsLater={buttons}
      >
        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {copy.steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
              <p className="font-display text-3xl leading-none text-coral" aria-hidden>
                {i + 1}
              </p>
              <h2 className="font-display mt-4 text-balance text-lg leading-tight text-white">{step.title}</h2>
              <p className="mt-3 leading-7 text-fg-muted">{step.body}</p>
            </li>
          ))}
        </ol>

        <ul className="mt-10 flex snap-x gap-4 overflow-x-auto lg:justify-center">
          {SCREENS.map((screen, i) => (
            <li key={screen} className="w-56 shrink-0 snap-start sm:w-60">
              <Image
                src={clubsScreen(screen, locale)}
                alt={copy.shots[i]}
                width={828}
                height={1799}
                sizes="240px"
                className="h-auto w-full rounded-[1.75rem] border border-white/15"
              />
              <p className="mt-3 text-center text-sm text-fg-muted">{copy.shots[i]}</p>
            </li>
          ))}
        </ul>

        <ContentSection title={copy.asksTitle}>
          {copy.asks.map(({ question, answer }) => (
            <div key={question} className="pb-3">
              <h3 className="text-lg font-semibold leading-7 text-fg">{question}</h3>
              <p className="mt-1">{answer}</p>
            </div>
          ))}
        </ContentSection>

        <ContentSection title={copy.helpTitle}>
          <p>
            {copy.help}{" "}
            <a className="text-coral hover:underline" href={`mailto:${CLUBS_EMAIL}`}>
              {CLUBS_EMAIL}
            </a>
            .
          </p>
        </ContentSection>
      </ContentPage>
    </>
  );
}
