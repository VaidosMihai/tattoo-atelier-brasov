# Ghid de Publicare pe GitHub & Vercel (`tattoo-atelier-brasov`)

Aplicația este configurată complet pentru deploy serverless pe **Vercel** cu bază de date **PostgreSQL** (Neon / Supabase / Vercel Postgres) și stocare serverless în baza de date (`StoredAsset`) pentru imaginile încărcate din `/admin` și din formularul de programări.

---

## 1. Încarcă proiectul pe GitHub

Repository țintă: `https://github.com/VaidosMihai/tattoo-atelier-brasov.git`

Rulează în PowerShell (din interiorul folderului `tattoo-atelier-brasov`):

```powershell
cd "d:\AutomationProjects\ECC PROJECT 2\tattoo-atelier-brasov"
git push -u origin main
```

*(Dacă este prima autentificare pe GitHub de pe acest PC, folosește browser-ul / Git Credential Manager sau un Personal Access Token).*

---

## 2. Creează baza de date PostgreSQL

În Vercel (Marketplace -> **Neon** sau **Supabase** sau **Vercel Postgres**), creează o bază de date PostgreSQL și copiază șirul de conectare (`DATABASE_URL`), de forma:

```text
postgresql://user:password@host/dbname?sslmode=require
```

---

## 3. Importă proiectul în Vercel

1. Intră în **Vercel Dashboard -> Add New -> Project**.
2. Selectează repository-ul **`VaidosMihai/tattoo-atelier-brasov`**.
3. Vercel va detecta automat `vercel.json` (`framework: nextjs`, `region: fra1` Europa, `buildCommand: npm run vercel-build`).
4. În **Environment Variables**, adaugă următoarele variabile pentru **Production** (și Preview dacă dorești):

| Variabilă | Valoare recomandată |
|---|---|
| `DATABASE_URL` | Șirul PostgreSQL (`postgresql://...`) |
| `ADMIN_EMAIL` | E-mailul cu care te loghezi în `/admin` |
| `ADMIN_INITIAL_PASSWORD` | O parolă puternică pentru contul de admin |
| `ADMIN_SESSION_SECRET` | Un secret aleatoriu de minim 32-64 caractere |
| `NEXT_PUBLIC_SITE_URL` | URL-ul site-ului Vercel (ex: `https://tattoo-atelier-brasov.vercel.app`) |

*(Opțional pentru notificări pe e-mail la programări noi și contact: formularul folosește implicit **FormSubmit** către adresa de e-mail salvată în `/admin/continut` — necesită activare unică la primul mesaj trimis, apăsând linkul **Activate Form** din inbox; poți seta opțional `FORMSUBMIT_TARGET` cu token-ul mascat FormSubmit sau `FORMSUBMIT_ENABLED="false"` dacă folosești `RESEND_API_KEY` / SMTP cu `NOTIFICATION_FROM_EMAIL` și `NOTIFICATION_TO_EMAIL`).*

*(Opțional pentru traducerea automată RO → EN a conținutului nou din `/admin`: `AI_GATEWAY_API_KEY` — recomandat pe Vercel, sau `DEEPL_API_KEY` / `GEMINI_API_KEY`. Pe Vercel, OIDC-ul integrat poate alimenta automat Vercel AI Gateway dacă este activat în proiect. Când un câmp EN este lăsat gol la salvare, acesta este tradus automat; câmpurile EN completate manual nu sunt suprascrise.)*

5. Apasă **Deploy**.
   Scriptul `scripts/vercel-build.mjs` va executa automat:
   - `prisma generate --schema=prisma/schema.postgres.prisma`
   - `prisma db push --schema=prisma/schema.postgres.prisma`
   - `tsx prisma/seed.ts` (inițializează categoriile, FAQ, Aftercare, placeholder-urile editabile și contul de Admin dacă nu există deja)
   - `next build`

---

## 4. După primul Deploy

1. Accesează `https://<domeniul-tau>.vercel.app/admin/login`.
2. Autentifică-te cu `ADMIN_EMAIL` și `ADMIN_INITIAL_PASSWORD`.
3. Înlocuiește datele demonstrative (nume artist, telefon, e-mail, link-uri Instagram/TikTok, prețuri, fotografii din portofoliu și recenzii) direct din panoul de administrare.
