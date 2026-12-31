"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { withoutInvite } from "@/lib/invite-privacy";

/** Visits and speed, counted without cookies and without anybody's invite. */
export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={(event) => ({ ...event, url: withoutInvite(event.url) })} />
      <SpeedInsights beforeSend={(event) => ({ ...event, url: withoutInvite(event.url) })} />
    </>
  );
}
