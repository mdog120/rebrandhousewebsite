# ReBrand House content migration

Retrieved from https://rebrandhouse.org/ on November 15, 2026. The complete crawl found 26 HTML pages (homepage, 16 other pages, and nine blog posts). The Life Groups page initially returned a placeholder; a second live fetch retrieved its full content.

The original redesign's photo assets, typography, colors, and existing section layouts are retained. Additional information lives in matching editorial pages, expanded group accordions, program links, and the shared footer directory. Repeated navigation, duplicated carousel labels, collapsed text previews, map controls, and GoDaddy branding are excluded. Full text is retained for all nine blog articles.

The cleaned source text is in `source-content.json`. The homepage's welcome, kids, serve, service duration, latest message, and podcast information is integrated directly into the existing sections.

## Source discrepancies

- The Life Groups page says The HUB meets Thursday, 7–8 PM; the current Mandate event calendar says Saturday, 7–8 PM Central. The HUB page identifies the calendar's Saturday time and preserves the announcement with a confirmation note. Contact hub@rebrandhouse.org or 737-808-1536 to confirm.
- Amen Corner is listed as ages 18–26, Sundays at 8:30 PM CST. The previous redesign's AM time has been corrected.
- ReConnect now says twice a month, replacing the previous redesign's second-Sunday wording.
- The visiting address is 2820 Hardy Street, Venus, TX 76084. Giving, privacy, and the Life Groups contact section also publish 2810 Hardy Street. Published mailing details are preserved with confirmation notes; directions use 2820.
- WatchNight 2025 is archived. Its original announcement mentions both 9 PM and 10 PM at 801 Kennedale Sublett Rd, Kennedale TX 76060. It is not promoted as an upcoming event.

## Forms and integrations

The December 30 functionality update replaces the old visit/contact and newsletter links with local forms and a server-side SMTP endpoint addressed to life@rebrandhouse.org. Delivery requires the church's sending configuration; mock tests did not send emails. Newsletter forms request enrollment from the team rather than managing a mailing list. Music registration keeps the published Google Form. YouTube now follows the channel's newest upload; the live calendar uses an official agenda embed. See the project README for current setup and remaining launch checks.

## Source-to-page inventory

- https://rebrandhouse.org/f/faith-community-engagement → `faith-community-engagement.html`
- https://rebrandhouse.org/f/the-armor-of-god-standing-strong-in-spiritual-battles → `the-armor-of-god-standing-strong-in-spiritual-battles.html`
- https://rebrandhouse.org/f/more-than-enough → `more-than-enough.html`
- https://rebrandhouse.org/f/doing-hard-things-believing-against-hope → `doing-hard-things-believing-against-hope.html`
- https://rebrandhouse.org/f/timely-help → `timely-help.html`
- https://rebrandhouse.org/f/dry-bones-will-live-again → `dry-bones-will-live-again.html`
- https://rebrandhouse.org/f/you%E2%80%99re-not-a-grasshopper → `you’re-not-a-grasshopper.html`
- https://rebrandhouse.org/f/let-go-and-let-god → `let-go-and-let-god.html`
- https://rebrandhouse.org/f/the-holiness-of-god-what-it-means-to-me → `the-holiness-of-god-what-it-means-to-me.html`
- https://rebrandhouse.org/reconnect → `reconnect.html`
- https://rebrandhouse.org/beliefs → `beliefs.html`
- https://rebrandhouse.org/plan-your-visit → `plan-your-visit.html`
- https://rebrandhouse.org/rooted → `rooted.html`
- https://rebrandhouse.org/growth-track → `growth-track.html`
- https://rebrandhouse.org/mandate → `mandate.html`
- https://rebrandhouse.org/watchnight-2025 → `watchnight-2025.html`
- https://rebrandhouse.org/refill-%7C-live-worship → `refill.html`
- https://rebrandhouse.org/rebrand-music → `rebrand-school-of-music.html`
- https://rebrandhouse.org/reignite → `reignite.html`
- https://rebrandhouse.org/history → `history.html`
- https://rebrandhouse.org/life-groups-1 → source retained in this archive; the Groups directory was removed at the user's request
- https://rebrandhouse.org/who-we-are → `who-we-are.html`
- https://rebrandhouse.org/give → `give.html`
- https://rebrandhouse.org/privacy-policy-%26-terms → `privacy-policy.html`
- https://rebrandhouse.org/leadership → `leadership.html`

Music-school details are merged into the original `rebrand-school-of-music.html` layout; `rebrand-music.html` redirects there. The user subsequently removed both `life-groups.html` and `groups.html`, along with the homepage Connect section. The HUB and Amen Corner retain their original photo pages. Efflorescence now has its own pink ministry page. REACH details live in `community-outreach.html`, linked from Who We Are. The current build includes 37 HTML entry points.

