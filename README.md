# Babillard Numérique du Campus

Application Next.js (mobile-first) pour centraliser les annonces officielles, événements associatifs et offres de stages.

## Stack
- Next.js 14 (App Router, TypeScript)
- PostgreSQL + Prisma (migrations versionnées)
- MinIO (stockage images/PDF, compression automatique)
- Docker / Docker Compose

## Démarrage rapide (dev)

1. Installer les dépendances
```bash
npm install
```

2. Démarrer PostgreSQL + MinIO
```bash
docker compose up -d
```

3. Configurer l'environnement
```bash
cp .env.example .env
```

4. Appliquer les migrations + seed admin
```bash
npx prisma migrate deploy
npx prisma db seed
```

5. Lancer l'app
```bash
npm run dev
```

Ouvrir http://localhost:3000

## Authentification
- Connexion avec **nom + matricule** (le matricule est traité comme mot de passe, hashé avec scrypt).
- Les comptes étudiants peuvent être créés via la page Connexion.
- Les comptes admin/service/association sont créés en base (seed admin via `.env`).

## Médias (MinIO)
- Images: redimensionnement max 1600px + conversion WebP.
- PDF: compression best-effort via Ghostscript (`gs`) si disponible.
- Buckets: `campus-public` (public) et `campus-private` (privé).

## Commandes utiles
```bash
npm run dev
npm run lint
npm run build
npm run db:migrate    # prisma migrate dev
npm run db:deploy     # prisma migrate deploy
npm run db:seed
```

## Déploiement
- Voir `docs/documentation-technique.md`.
- Prod: `docker compose -f docker-compose.prod.yml up -d --build` (adapter `.env`).
