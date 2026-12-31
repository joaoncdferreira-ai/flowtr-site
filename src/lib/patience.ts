// How long an invite waits for the server. The functions behind it sleep while nobody
// uses them, which is nearly always, and take 3 to 6 seconds to wake up.
//
// A person gets the page as soon as always, without the name if need be. A chat asks
// only once, right when the link is pasted, and shows for ever what it was given.

const PERSON_MS = 2500;
/** For the card of a link: what a sleeping function takes, and the way there and back. */
export const CARD_MS = 7000;

/**
 * Who makes the card of a link. iMessage says it is Facebook and Twitter; Telegram,
 * that it is like Twitter; Signal, that it is WhatsApp. WhatsApp starts with its name:
 * further on, it is somebody reading the page inside it.
 */
const CARD_MAKERS =
  /^WhatsApp\/|facebookexternalhit|Twitterbot|TelegramBot|Slackbot|Discordbot|LinkedInBot|SkypeUriPreview/i;

export const patienceWith = (userAgent: string) => (CARD_MAKERS.test(userAgent) ? CARD_MS : PERSON_MS);
