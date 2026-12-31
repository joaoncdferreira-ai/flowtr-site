import Link from "next/link";
import { Reveal } from "./Reveal";
import { clubsCopy } from "@/lib/clubs-i18n";
import { localePath, type Locale } from "@/lib/site-i18n";

/** On the home page: the way to the page for running clubs. */
export function ClubsInvite({ locale }: { locale: Locale }) {
  const copy = clubsCopy[locale].invite;
  return (
    <section id="clubes" className="relative">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="surface flex flex-col gap-7 p-7 md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <h2 className="font-display text-2xl leading-tight text-white md:text-3xl">{copy.title}</h2>
              <p className="mt-3 max-w-2xl leading-7 text-[color:var(--color-fg-muted)] md:text-lg">{copy.body}</p>
            </div>
            <Link href={localePath(locale, "/clubes")} className="btn btn-primary btn-fit shrink-0">
              {copy.link}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
