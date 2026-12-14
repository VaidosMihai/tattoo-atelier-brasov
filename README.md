# Tattoo Atelier Brașov

Website modern, dark gothic-minimalist, cu portofoliu dinamic, sistem de solicitare programări (fără confirmare automată) și panou complet de administrare (`/admin`) pentru un artist tatuator din **Brașov, România**.

## Tehnologii

- **Next.js 15** (App Router, TypeScript `strict`)
- **Tailwind CSS** + `framer-motion` + `lucide-react`
- **Prisma ORM 6** — SQLite local (`prisma/schema.prisma`) și PostgreSQL pentru producție/Vercel (`prisma/schema.postgres.prisma`)
- **Stocare duală:** disc local în dezvoltare (`LocalStorageProvider`) și tabelul `StoredAsset` din baza de date pe Vercel (`DatabaseStorageProvider`)
- **Zod**, **bcryptjs**, **jose** (sesiuni `HttpOnly`), **Vitest**, **Playwright** + `@axe-core/playwright`

## Pornire rapidă (Windows / PowerShell)

```powershell
cd "d:\AutomationProjects\ECC PROJECT 2\tattoo-atelier-brasov"
Copy-Item .env.example .env
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Aplicația pornește pe `http://localhost:3010`.

## Publicare pe GitHub & Vercel

Vezi ghidul pas cu pas în [DEPLOY_VERCEL.md](./DEPLOY_VERCEL.md).

## Administrare (`/admin`)

- URL autentificare: `http://localhost:3010/admin/login`
- Credențialele inițiale sunt configurate în `.env` (`ADMIN_EMAIL` și `ADMIN_INITIAL_PASSWORD`).
- Din `/admin` poți modifica fără cod:
  - Numele artistului, numele atelierului, logo-ul, imaginea de fundal Hero, portretul artistului, textele „Despre mine”, telefonul, e-mailul, Instagram și TikTok.
  - Categoriile din portofoliu (fiecare categorie nouă creează automat pagina `/portofoliu/[slug]`).
  - Lucrările / fotografiile din portofoliu.
  - Prețurile și mențiunea de estimare.
  - Etapele de Aftercare, Recenziile și Întrebările frecvente (FAQ).
  - Solicitările de programare (cu vizualizare imagini de referință private și actualizare status `PENDING_REVIEW` -> `CONFIRMED` / `NEEDS_INFO` / `DECLINED`) și mesajele de contact.

## Verificare & Teste

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```
