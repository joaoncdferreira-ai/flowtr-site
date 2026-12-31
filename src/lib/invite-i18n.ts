// Everything the invite pages (/c/<code>, /e/<code>) and their link cards say,
// in the site's three languages. Pure: no data fetching and no runtime
// imports, so the choice of language and the texts are tested on their own
// (`npm test`).
//
// Two languages are at play:
// - the page follows the phone of whoever opens it (`readerLanguage`);
// - the card is drawn once, when the link is sent, and everybody in the chat
//   sees that same card. No request says who will read it, so it follows
//   whoever invites (`cardLanguage`) and, when that is not English, says what
//   it is in English too.

import type { InvitePreview } from "@/lib/invite-preview";
import type { Locale } from "@/lib/site-i18n";
import type { TeamPreview } from "@/lib/team-preview";

const LANGUAGES: readonly Locale[] = ["pt", "en", "es"];

/** «pt-BR» → «pt»; null for anything the site doesn't speak. */
export function siteLanguage(tag: unknown): Locale | null {
  if (typeof tag !== "string") return null;
  const language = tag.trim().toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.find((known) => known === language) ?? null;
}

/**
 * The reader's language: the first of ours in their phone's own order of
 * preference (`Accept-Language`), or English when none of ours is there.
 */
export function readerLanguage(acceptLanguage: string | null | undefined): Locale {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.split(";");
      const q = params.map((p) => p.trim().toLowerCase()).find((p) => p.startsWith("q="));
      const weight = q ? Number.parseFloat(q.slice(2)) : 1;
      return { language: siteLanguage(tag), weight: Number.isFinite(weight) ? weight : 0 };
    })
    .filter((entry) => entry.weight > 0)
    // Stable sort: the same weight keeps the header's order.
    .sort((a, b) => b.weight - a.weight);
  return wanted.find((entry) => entry.language)?.language ?? "en";
}

/**
 * The card's language: the one whoever sent the link uses in the app, which
 * the link itself says (`?l=`, from 1.0.14 on). Links of older versions don't:
 * then it is the one the server knows for the person or team, which it only
 * learns from phones with notifications on, and Portuguese failing that.
 */
export function cardLanguage(
  preview: { language: Locale | null } | null,
  sender?: unknown,
): Locale {
  return siteLanguage(sender) ?? preview?.language ?? "pt";
}

export type InviteTexts = {
  invalidTitle: string;
  invalidInvite: string;
  invalidTeam: string;
  goToSite: string;
  missingInvite: string;
  endedInvite: string;
  openApp: string;
  acceptInvite: string;
  acceptHint: string;
  openInvite: string;
  copied: string;
  appStore: string;
  googlePlay: string;
  onPhone: string;
  waitlist: string;
  teams: string;
  joinTeamTitle: string;
  joinTeam: string;
  openTeam: string;
  missingTeam: string;
  teamCode: string;
  scanTeam: string;
  meetFlowtr: string;
  invitePitch: string;
  imagePitch: string;
  teamPitch: string;
};

export const inviteTexts: Record<Locale, InviteTexts> = {
  pt: {
    invalidTitle: "Convite inválido",
    invalidInvite: "Este link de convite está incompleto ou é inválido.",
    invalidTeam: "Este link de equipa está incompleto ou é inválido.",
    goToSite: "Ir para a Flowtr",
    missingInvite: "Este convite já não existe.",
    endedInvite: "Este convite já terminou.",
    openApp: "Abrir a Flowtr",
    acceptInvite: "Aceitar o convite",
    acceptHint: "Abre a Flowtr. Se ainda não a tens, segue para o Google Play.",
    openInvite: "Já tens a Flowtr? Abrir o convite",
    copied: "O convite fica copiado. Depois de instalar, a Flowtr abre no convite.",
    appStore: "Descarregar na App Store",
    googlePlay: "Descarregar no Google Play",
    onPhone: "Abre este link no telemóvel.",
    waitlist: "Avisa-me quando estiver disponível",
    teams: "Equipas",
    joinTeamTitle: "Entra na equipa",
    joinTeam: "Entrar na equipa",
    openTeam: "Já tens a Flowtr? Entrar na equipa",
    missingTeam: "Esta equipa já não existe.",
    teamCode: "Código da equipa:",
    scanTeam: "Aponta a câmara do telemóvel para entrares na equipa.",
    meetFlowtr: "Conhecer a Flowtr",
    invitePitch:
      "A Flowtr é um jogo no mapa real: corres, caminhas ou pedalas e conquistas território.",
    imagePitch: "Corres, caminhas ou pedalas e conquistas território.",
    teamPitch:
      "Na Flowtr, as tuas corridas e caminhadas contam para ti e para a tua equipa. Todos os meses há um novo ranking de equipas.",
  },
  en: {
    invalidTitle: "Invalid invite",
    invalidInvite: "This invite link is incomplete or invalid.",
    invalidTeam: "This team link is incomplete or invalid.",
    goToSite: "Go to Flowtr",
    missingInvite: "This invite no longer exists.",
    endedInvite: "This invite has ended.",
    openApp: "Open Flowtr",
    acceptInvite: "Accept the invite",
    acceptHint: "Opens Flowtr. If you don't have it yet, it takes you to Google Play.",
    openInvite: "Already have Flowtr? Open the invite",
    copied: "The invite is copied. Once you install Flowtr, it opens on the invite.",
    appStore: "Download on the App Store",
    googlePlay: "Download on Google Play",
    onPhone: "Open this link on your phone.",
    waitlist: "Let me know when it's available",
    teams: "Teams",
    joinTeamTitle: "Join the team",
    joinTeam: "Join the team",
    openTeam: "Already have Flowtr? Join the team",
    missingTeam: "This team no longer exists.",
    teamCode: "Team code:",
    scanTeam: "Point your phone's camera here to join the team.",
    meetFlowtr: "Discover Flowtr",
    invitePitch:
      "Flowtr is a game played on the real map: run, walk or ride and conquer territory.",
    imagePitch: "Run, walk or ride and conquer territory.",
    teamPitch:
      "On Flowtr, your runs and walks count for you and for your team. Every month there's a new team ranking.",
  },
  es: {
    invalidTitle: "Invitación no válida",
    invalidInvite: "Este enlace de invitación está incompleto o no es válido.",
    invalidTeam: "Este enlace de equipo está incompleto o no es válido.",
    goToSite: "Ir a Flowtr",
    missingInvite: "Esta invitación ya no existe.",
    endedInvite: "Esta invitación ya ha terminado.",
    openApp: "Abrir Flowtr",
    acceptInvite: "Aceptar la invitación",
    acceptHint: "Abre Flowtr. Si aún no la tienes, te lleva a Google Play.",
    openInvite: "¿Ya tienes Flowtr? Abrir la invitación",
    copied: "La invitación queda copiada. Cuando instales Flowtr, se abrirá en la invitación.",
    appStore: "Descargar en la App Store",
    googlePlay: "Descargar en Google Play",
    onPhone: "Abre este enlace en el móvil.",
    waitlist: "Avísame cuando esté disponible",
    teams: "Equipos",
    joinTeamTitle: "Únete al equipo",
    joinTeam: "Unirme al equipo",
    openTeam: "¿Ya tienes Flowtr? Unirme al equipo",
    missingTeam: "Este equipo ya no existe.",
    teamCode: "Código del equipo:",
    scanTeam: "Apunta aquí con la cámara del móvil para unirte al equipo.",
    meetFlowtr: "Conocer Flowtr",
    invitePitch:
      "Flowtr es un juego en el mapa real: corres, caminas o pedaleas y conquistas territorio.",
    imagePitch: "Corres, caminas o pedaleas y conquistas territorio.",
    teamPitch:
      "En Flowtr, tus carreras y caminatas cuentan para ti y para tu equipo. Cada mes hay un nuevo ranking de equipos.",
  },
};

// ── Challenge invites (/c/<code>) ───────────────────────────────────────────

type Kind = "loop" | "friendly" | "duel" | "group" | "other";

function inviteKind(preview: InvitePreview | null, together: boolean): Kind {
  // No data: `?k=volta` marks a «go with someone» invite; anything else stays
  // neutral (duels, groups and friendly challenges share links without it).
  const kind = preview?.kind ?? "other";
  if (kind === "friendly" || kind === "duel" || kind === "group") return kind;
  if (kind === "other") return together ? "loop" : "other";
  return "loop";
}

/** Headline per kind: [with the inviter's first name, without it]. */
const headlines: Record<Locale, Record<Kind, [(name: string) => string, string]>> = {
  pt: {
    loop: [(n) => `${n} convida-te para uma volta`, "Convite para uma volta"],
    friendly: [(n) => `${n} convida-te para um desafio amigável`, "Desafio amigável"],
    duel: [(n) => `${n} desafia-te para um duelo`, "Convite para um duelo"],
    group: [(n) => `${n} convida-te para um desafio de grupo`, "Desafio de grupo"],
    other: [(n) => `${n} convida-te para a Flowtr`, "Convite para a Flowtr"],
  },
  en: {
    loop: [(n) => `${n} invites you for a loop`, "You're invited for a loop"],
    friendly: [(n) => `${n} invites you to a friendly challenge`, "Friendly challenge"],
    duel: [(n) => `${n} challenges you to a duel`, "You're invited to a duel"],
    group: [(n) => `${n} invites you to a group challenge`, "Group challenge"],
    other: [(n) => `${n} invites you to Flowtr`, "You're invited to Flowtr"],
  },
  es: {
    loop: [(n) => `${n} te invita a dar una vuelta`, "Invitación a dar una vuelta"],
    friendly: [(n) => `${n} te invita a un reto amistoso`, "Reto amistoso"],
    duel: [(n) => `${n} te reta a un duelo`, "Invitación a un duelo"],
    group: [(n) => `${n} te invita a un reto de grupo`, "Reto de grupo"],
    other: [(n) => `${n} te invita a Flowtr`, "Invitación a Flowtr"],
  },
};

const friendlyGoal: Record<Locale, string> = {
  pt: "Quem faz mais km esta semana, só por diversão.",
  en: "Who does more km this week, just for fun.",
  es: "Quién hace más km esta semana, solo por diversión.",
};

/** Headline and optional sub-line of an invite. */
export function inviteCopy(preview: InvitePreview | null, together: boolean, locale: Locale) {
  const kind = inviteKind(preview, together);
  const name = preview?.firstName ?? "";
  const [named, unnamed] = headlines[locale][kind];
  return {
    title: name ? named(name) : unnamed,
    subtitle: kind === "friendly" ? friendlyGoal[locale] : null,
  };
}

/** What the link card of an invite says (always with the full date). */
export function inviteCard(preview: InvitePreview | null, together: boolean, locale: Locale) {
  return {
    title: inviteCopy(preview, together, locale).title,
    description: [
      locale === "en" ? null : inviteCopy(preview, together, "en").title,
      meetingTime(preview, locale, { relative: false }),
      inviteTexts[locale].invitePitch,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}

// ── Meeting time ────────────────────────────────────────────────────────────

// British English: day before month and a 24-hour clock, like the other two.
const dateLocale: Record<Locale, string> = { pt: "pt-PT", en: "en-GB", es: "es-ES" };

const nearDays: Record<Locale, { today: string; tomorrow: string }> = {
  pt: { today: "Hoje", tomorrow: "Amanhã" },
  en: { today: "Today", tomorrow: "Tomorrow" },
  es: { today: "Hoy", tomorrow: "Mañana" },
};

function dayKey(ms: number, timeZone: string) {
  // en-CA gives YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));
}

function addDays(key: string, days: number) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * «Hoje, 18:30», «Amanhã, 18:30» or «Sábado, 16 de novembro, 18:30», in the
 * invite's own time zone; null when no time was set. `relative: false` always
 * uses the full date (cards are kept by WhatsApp, so «Hoje» would go stale).
 */
export function meetingTime(
  preview: Pick<InvitePreview, "meetAtMillis" | "timeZone"> | null,
  locale: Locale,
  { relative = true, now = Date.now() }: { relative?: boolean; now?: number } = {},
) {
  if (preview?.meetAtMillis == null) return null;
  const { meetAtMillis: millis, timeZone } = preview;
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(dateLocale[locale], { timeZone, ...options }).format(new Date(millis));
  const time = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

  if (relative) {
    const meetDay = dayKey(millis, timeZone);
    const today = dayKey(now, timeZone);
    if (meetDay === today) return `${nearDays[locale].today}, ${time}`;
    if (meetDay === addDays(today, 1)) return `${nearDays[locale].tomorrow}, ${time}`;
  }

  const weekday = format({ weekday: "long" });
  const dayMonth = format({ day: "numeric", month: "long" });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${dayMonth}, ${time}`;
}

// ── Team invites (/e/<code>) ────────────────────────────────────────────────

function englishOrdinal(n: number) {
  const suffix = { one: "st", two: "nd", few: "rd", other: "th", zero: "th", many: "th" };
  return `${n}${suffix[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
}

const teamWords: Record<
  Locale,
  {
    club: string;
    company: string;
    members: (n: number) => string;
    place: (n: number, month: string) => string;
    join: (name: string) => string;
    unknown: string;
  }
> = {
  pt: {
    club: "Clube de corrida",
    company: "Empresa",
    members: (n) => (n === 1 ? "1 membro" : `${n} membros`),
    place: (n, month) => `${n}.º em ${month}`,
    join: (name) => `Entra na equipa ${name}`,
    unknown: "Convite para uma equipa da Flowtr",
  },
  en: {
    club: "Running club",
    company: "Company",
    members: (n) => (n === 1 ? "1 member" : `${n} members`),
    place: (n, month) => `${englishOrdinal(n)} in ${month}`,
    join: (name) => `Join ${name} on Flowtr`,
    unknown: "You're invited to a Flowtr team",
  },
  es: {
    club: "Club de running",
    company: "Empresa",
    members: (n) => (n === 1 ? "1 miembro" : `${n} miembros`),
    place: (n, month) => `${n}.º en ${month}`,
    join: (name) => `Únete al equipo ${name}`,
    unknown: "Invitación a un equipo de Flowtr",
  },
};

/** «Clube de corrida · 26 membros · 3.º em novembro» */
export function teamFacts(team: TeamPreview, locale: Locale, now = new Date()) {
  const words = teamWords[locale];
  const facts = [team.kind === "company" ? words.company : words.club, words.members(team.memberCount)];
  if (team.monthRank != null) {
    // The server's months are UTC.
    const month = new Intl.DateTimeFormat(dateLocale[locale], { month: "long", timeZone: "UTC" });
    facts.push(words.place(team.monthRank, month.format(now)));
  }
  return facts.join(" · ");
}

/** Headline of a team invite: the team's name, or neutral words without it. */
export function teamTitle(team: TeamPreview | null, locale: Locale) {
  const words = teamWords[locale];
  return team && !team.missing && team.name ? words.join(team.name) : words.unknown;
}

/** What the link card of a team invite says. */
export function teamCard(team: TeamPreview | null, locale: Locale, now = new Date()) {
  const known = team && !team.missing && team.name;
  return {
    title: teamTitle(team, locale),
    description: [
      // The name is already in the title: here only what the link is for.
      locale === "en" ? null : known ? "Join this team on Flowtr" : teamTitle(team, "en"),
      team && !team.missing ? teamFacts(team, locale, now) : null,
      inviteTexts[locale].teamPitch,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
