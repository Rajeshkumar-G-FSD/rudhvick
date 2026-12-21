# RIDHVICK APPARELS website

A responsive Next.js website based on the supplied seven reference screenshots. Includes the home page, six brand pages (AVRO, PARQUE, REZON, WEAVORA, VAYRO and CREWON), About, Manufacturing, Product Catalogue, Sustainability and Contact pages, plus a protected admin editor.

## Important handoff note

The provided screenshots are the visual reference. The project includes cropped image assets taken from those screenshots so the initial version stays close to the supplied layouts and imagery. They are image crops from flattened reference screenshots, not the original high-resolution photography. For a production-quality site, replace them with the original image files wherever available. The visual layout is responsive and the page content is editable.

## Stack

- Next.js 15 + React + TypeScript
- Supabase Auth for the admin login
- Supabase Postgres (`site_content`) for website content
- Supabase Storage (`site-media`) for uploaded images

## Run locally

1. Install Node.js 20 or later.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local` and enter your Supabase project URL and anon key.
5. Run `npm run dev` and open http://localhost:3000.

Without Supabase credentials, the public website runs using its built-in starter content. Admin login and cloud publishing require Supabase.

## Supabase setup

1. Create a Supabase project.
2. In Authentication > Users, create the administrator user with an email and password. Disable public sign-ups in Authentication settings.
3. Open `supabase/setup.sql`, replace both occurrences of `ADMIN_EMAIL` with the exact admin email, and run the SQL in Supabase SQL Editor.
4. In Project Settings > API, copy the Project URL and anon/public key into `.env.local`.
5. Restart the Next.js server.
6. Open `/admin` and sign in with the administrator credentials.

The SQL grants public read access to the website content and uploaded media. Only the configured admin email can update content or upload/modify/delete media. Never put the Supabase service-role key in this project or in browser code.

## Managing website content

- Visit `/admin` and sign in.
- Upload an image in the Upload Images area. The image is stored in the `site-media` bucket and its public URL is copied to your clipboard.
- In the JSON editor, replace the appropriate image path with that URL, or edit text, category names, feature lists, navigation labels, contact details and page descriptions.
- Click **Save & Publish**. The public pages read the latest saved content from Supabase.
- The editor edits the complete content object. Keep the existing JSON structure and valid JSON syntax. Make a backup copy before large edits.

All starter content is in `src/lib/content.ts`. If Supabase is not configured, edit that file to change the local starter content.

## Pages

- `/` – Home
- `/brands` – Brand directory
- `/brands/avro`, `/brands/parque`, `/brands/rezon`, `/brands/weavora`, `/brands/vayro`, `/brands/crewon`
- `/about`, `/manufacturing`, `/catalogue`, `/sustainability`, `/contact`
- `/admin` – protected content and image management

## Deploy

Recommended: Vercel for the Next.js app and Supabase for database, authentication and image storage.

1. Push this project to a GitHub repository.
2. In Vercel, import the repository.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as Vercel environment variables.
4. Deploy. Vercel detects Next.js automatically.
5. Add your production domain in Vercel and configure the DNS records at your domain provider.
6. In Supabase Auth URL Configuration, set the Site URL to your production domain and add the production `/admin` URL to the allowed redirect URLs.

## Image map

Images used by the page templates are under `public/images/`. The original supplied screenshots are preserved under `public/reference/` for visual comparison. The `make_assets.py` script documents how the image crops were generated from the uploaded references.

## Before launch checklist

- Replace screenshot-derived crops with original licensed photography/logos when available.
- Confirm phone, email, company address and legal company details.
- Confirm all product/category descriptions and claims, including any safety/compliance references.
- Create the Supabase admin user and apply the SQL policy with the exact admin email.
- Test the site on mobile, desktop and tablet.
- Test admin sign-in, image upload, content save, and public page updates.
- Configure domain, SSL and backups in Supabase.
