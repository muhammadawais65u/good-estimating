# Good Estimating LLC

Fresh Next.js App Router + TypeScript website. Five complete routes, server-rendered copy and navigation, a small CSS design system and small client components for quote preparation and mobile menu behavior. No deployment or DNS changes have been made.

## Run locally

Use Node.js 20.9 or newer (developed with Node 24) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` followed by `npm start`. Use `npm run typecheck` and `npm run lint` for static checks.

## Editing service and trade pages in the dashboard

`/dashboard/pages/` (admin and manager roles) edits the services and trades pages without code:

- **Import from Word:** upload a `.docx` and a main photo. The file is turned into a designed draft in the browser by fixed rules (`src/lib/pages/word.ts`, using `mammoth`); no AI service or key is used. The page address, Google title and description come from the table at the top of the file. Each Heading 2 becomes a section.
- **Editor** (`/page-editor/`): type on the page itself, format text, add, copy, move or delete cards and sections, replace photos, insert tables. **Save draft** does not change the website; **Publish** does.
- **Reset** returns a built-in page to its original design, kept in code as `original.tsx` next to its `page.tsx`. Once a built-in page is published from the dashboard, changes to `original.tsx` do not show until it is reset.

New pages are served at `/services/<name>/` and join the sitemap when published. The header menus are still set in `src/content/navigation.ts`.

Content is stored as JSON in `site_pages` and photos in `site_media` (see `db/schema.sql`). After updating from an older version, run `npm run db:setup` once to create these tables. Every save is checked on the server against an allowlist (`sanitizeDoc` in `src/lib/pages/doc.ts`).

## Editing in code

- `src/content/homepage.ts`: homepage services, trades, process and FAQs. `src/app/homepage.css` contains the homepage-specific layout.
- `src/content/navigation.ts`: shared desktop, mobile and footer navigation, including homepage section links.
- `src/content/business.ts`: confirmed business facts, software, sample email and live route inventory.
- `src/content/services.ts`: typed, trade-specific service content. `src/components/service-page.tsx` is the reusable layout; add separate route files and original content for future Electrical, Plumbing and MEP pages.
- `src/components/shared.tsx`: shared navigation, footer, FAQ, CTA and decorative drawing. Drawing is purely decorative and is not an estimate or client sample.
- `src/lib/seo.tsx`: metadata, canonical URLs, environment indexing and structured data.
- `src/app/globals.css`: responsive design tokens and styles; system fonts, no external font downloads.
- `public/brand/README.md`: exact asset path and instructions for the missing owner-supplied logo. Temporary text wordmark only.

## Backend: quote forms, dashboard and email

Both quote forms (homepage hero and `/get-a-quote/`) submit to a Server Action (`src/app/actions/quote.ts`). It validates every field again on the server (`src/lib/quote.ts`), drops spam caught by a hidden honeypot field, allows 5 submissions per visitor IP per hour (IP is stored only as a salted hash), saves the lead in Postgres and emails an alert through Resend with the visitor as reply-to. If email is not configured or fails, the lead is still saved and the dashboard shows the email status.

The hero form lists drawing file names only; files are not uploaded. The team asks for files when replying.

**Dashboard:** `/login/` → `/dashboard/` (overview, 14-day chart, pipeline) and `/dashboard/leads/` (search, status filter, detail page with status, private notes and delete). Admin passwords are hashed with scrypt; sessions are signed httpOnly cookies (7 days); login is limited to 5 failed attempts per IP per 15 minutes. `src/proxy.ts` only does quick redirects. The real check is `requireAdmin()` in every dashboard page and admin action. The admin area is always noindex.

### Setup

1. Create a Neon project and copy the **pooled** connection string.
2. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `SESSION_SECRET` (the file has a command to generate one), and optionally `RESEND_API_KEY` and `MAIL_FROM`.
3. Create the tables and the first admin:

   ```sh
   npm run db:setup -- --admin you@goodestimatings.com "a-strong-password" "Your Name"
   ```

   Running it again is safe. Running it with an existing email resets that admin's password.
4. In Resend, verify the `goodestimatings.com` domain (DNS records) and use an address on it for `MAIL_FROM`.
5. On Netlify, add the same variables under Site configuration → Environment variables, then redeploy.

Database schema: `db/schema.sql`.

## Indexing and launch

Copy `.env.example` to `.env.local` if needed. `SITE_INDEXABLE` defaults to false: pages emit noindex/nofollow and robots.txt disallows crawling. Set `SITE_INDEXABLE=true` **only on the actual production deployment**, then rebuild. Keep it false on all previews/staging, even when `NODE_ENV=production`. Production allows crawling and advertises the sitemap. Noindex is not access control; protect confidential previews with hosting authentication if needed.

All canonicals point to `https://goodestimatings.com` with trailing slashes. The sitemap lists the canonical routes in `src/content/business.ts` plus pages published from the dashboard. Set optional `GOOGLE_SITE_VERIFICATION` to the actual supplied verification token and rebuild. Open Graph text metadata is present; no fabricated image or verification identifier is used. There are no analytics trackers.

**Before replacing the live site, review the current production URL inventory and create any needed explicit 301 redirects.** Audit existing backlinks, indexed URLs and canonical/trailing-slash behavior. Do not redirect all missing paths to the homepage; the custom not-found page returns an actual 404. Confirm production indexing, provider behavior if added, business copy and the supplied logo before launch.

## Next batch

Add original Electrical, Plumbing and combined MEP service pages using the shared template; update live links and sitemap together. Integrate the real logo and approved estimate samples when supplied, with sample components only once usable material exists. Complete the production URL/redirect review before a separately authorized launch.
