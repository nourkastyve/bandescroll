# Documentation Technique / Technical Documentation
## Babillard Numérique du Campus (Campus Digital Noticeboard)

- **Version:** 1.0 (draft)
- **Date:** 2026-12-14
- **Stack:** Next.js (App Router, TypeScript), PostgreSQL, Prisma, MinIO, Docker
- **Cible / Target:** Web mobile-first (PWA-ready), déployable sur Contabo

---

## 1. Aperçu / Overview

**FR:** Application web centralisant les annonces officielles, les offres de stages et les événements associatifs afin de remplacer les panneaux d'affichage physiques. L'accent est mis sur la lecture rapide sur mobile, la performance (pagination, médias optimisés) et une administration simple.

**EN:** A web application that centralizes official announcements, internship offers, and student/community events to replace physical notice boards. Focus: mobile-first reading, performance (pagination, optimized media), and simple administration.

### Objectifs / Goals
- Diffusion fiable et à jour des informations campus.
- Réduction de la latence: pagination systématique, chargement différé des médias, compression maximale.
- Accès public à la consultation; accès contrôlé pour la publication et pour les offres de stage.
- Traçabilité des changements (migrations BD versionnées, Git).

---

## 2. Périmètre fonctionnel / Functional Scope

### 2.1 Rôles / Roles
| Rôle | Permissions |
|---|---|
| `VISITOR` (anonyme) | Consulter annonces et événements publiés. Pas d'accès aux détails complets postulation stage sans connexion. |
| `STUDENT` (connecté) | Consulter tout contenu publié, accéder aux offres de stage (détails, documents). |
| `SERVICE` | Créer/éditer/publier ses contenus (annonces/événements/stages selon périmètre). |
| `ASSOCIATION` | Créer/éditer/publier événements/annonces associatifs. |
| `ADMIN` | Gestion globale: utilisateurs, rôles, modération, workflow, configuration. |

> Publication réservée aux rôles `ADMIN`, `SERVICE`, `ASSOCIATION`. La consultation est ouverte sauf les offres de stage (connexion requise).

### 2.2 Workflow de contenu / Content Workflow
`DRAFT` → `PUBLISHED` → `EXPIRED` (+ `ARCHIVED` optionnel)

- **DRAFT:** visible auteur/admin uniquement.
- **PUBLISHED:** visible selon règles d'accès; `publishedAt` renseigné.
- **EXPIRED:** bascule automatique quand `expiresAt < now()` ou `eventEndAt < now()`; masqué des listes par défaut, consultable en archive.
- **ARCHIVED:** retrait manuel (admin).
- Toute transition journalisée (`AuditLog`).

### 2.3 Modules
#### A. Annonces officielles / Official Announcements
- Champs: `title`, `summary`, `body` (rich text/markdown sûr), `category`, `author`, `publishedAt`, `expiresAt`, `pinned`, `attachments[]`.
- Vue liste: cartes sobres, tri par épinglé puis date desc.
- Vue détail: corps, pièces jointes PDF/images.

#### B. Événements associatifs / Events (vue « journal »)
- Champs: `title`, `summary`, `body`, `organizer` (association/service), `location`, `startAt`, `endAt`, `coverImage`, `gallery[]`, `documents[]`, `tags[]`.
- **Design “journal/editorial”:** grille éditoriale mobile-first, gros titres, hiérarchie typographique forte, rubriques, date/lieu en manchette, image de couverture immersive, galerie en bandes, documents en encarts “à télécharger”.
- Mise en avant des événements proches (section “À la une”).

#### C. Offres de stages / Internship Offers (style « iconique »)
- Champs: `title`, `companyName`, `companyLogo`, `domain`, `location`, `duration`, `type` (PFE/stage/alternance), `description`, `requirements`, `contactEmail/phone/url`, `deadline`, `documents[]`.
- **Design “iconique”:** cartes à pictogrammes (domaine, durée, lieu, deadline), repères visuels rapides, badges de statut (nouveau, expire bientôt), CTA clair.
- Accès détail/documents réservé aux utilisateurs connectés.

### 2.4 Règles transverses
- Recherche texte (titre, entreprise, tags) + filtres (catégorie, domaine, date, statut).
- **Pagination obligatoire** sur toutes les listes (pas de chargement massif).
- Favoris/partage lien (option MVP+).
- Accessibilité: contraste, focus visible, navigation clavier, textes alternatifs.

---

## 3. Architecture / Architecture

### 3.1 Vue d'ensemble
```text
[Mobile/Web Client (Next.js App Router, RSC)]
        | HTTPS (TLS)
[Next.js Server: RSC + Route Handlers / Server Actions]
   |            |               |                
[PostgreSQL]  [MinIO(S3)]   [Auth (JWT/session)]
   | (Prisma ORM + migrations versionnées)
[Worker/cron (expiration, nettoyage, optimisation)]
```

### 3.2 Choix techniques
- **Next.js (TypeScript, App Router):** rendu serveur (RSC) pour listes rapides, streaming/suspense, Server Actions/Route Handlers pour mutations.
- **PostgreSQL:** données relationnelles, indexation, recherche texte (`tsvector`) pour titres/contenus.
- **Prisma:** schéma unique, migrations versionnées (`prisma migrate`), client typé.
- **MinIO (S3-compatible):** stockage objets (images, PDF) hors BD; URLs signées pour les ressources protégées (stages).
- **Validation:** Zod (entrées API/formulaires).
- **Auth:** Credentials custom (nom + matricule) via Auth.js (NextAuth) ou implémentation maison avec session JWT signée; hash Argon2id.

### 3.3 Structure projet (proposée)
```text
src/
  app/                    # routes (public, auth, admin)
    (public)/annonces/
    (public)/evenements/
    (public)/stages/      # liste publique, détail protégé
    admin/
    api/                  # route handlers (upload, webhooks)
  components/             # UI (cards, journal, filters, uploader)
  lib/                    # prisma, auth, minio, validators, rbac
  server/                 # services (content, media, users)
  styles/
prisma/
  schema.prisma
  migrations/             # versionnées (Git)
docs/
  documentation-technique.md
docker/                   # docker-compose, nginx, env
```

---

## 4. Modèle de données / Data Model (Prisma, indicatif)

```prisma
enum Role { VISITOR STUDENT SERVICE ASSOCIATION ADMIN }
enum ContentStatus { DRAFT PUBLISHED EXPIRED ARCHIVED }
enum ContentType { ANNOUNCEMENT EVENT INTERNSHIP }

model User {
  id           String   @id @default(cuid())
  name         String
  matriculeHash String  @unique // Argon2id hash (matricule = mot de passe)
  role         Role     @default(STUDENT)
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  contents     Content[] @relation("AuthorContents")
}

model Content {
  id          String        @id @default(cuid())
  type        ContentType
  status      ContentStatus @default(DRAFT)
  title       String
  summary     String?
  body        String?
  category    String?
  domain      String?       // stages
  companyName String?       // stages
  location    String?
  duration    String?       // stages
  contact     String?
  startAt     DateTime?     // events
  endAt       DateTime?     // events
  deadlineAt  DateTime?     // stages
  publishedAt DateTime?
  expiresAt   DateTime?
  pinned      Boolean       @default(false)
  authorId    String
  author      User          @relation("AuthorContents", fields: [authorId], references: [id])
  media       Media[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([type, status, publishedAt(sort: Desc)])
  @@index([type, status, startAt])
  @@index([deadlineAt])
}

model Media {
  id         String   @id @default(cuid())
  contentId  String?
  content    Content? @relation(fields: [contentId], references: [id], onDelete: Cascade)
  kind       String   // image | pdf | logo
  bucket     String
  objectKey  String   @unique
  mimeType   String
  sizeBytes  Int
  width      Int?
  height     Int?
  checksum   String
  createdAt  DateTime @default(now())
}

model AuditLog {
  id        String   @id @default(cuid())
  actorId   String?
  action    String
  entity    String
  entityId  String
  meta      Json?
  createdAt DateTime @default(now())
}
```

**Notes:** index sur `(type,status,publishedAt)` pour les listes paginées; recherche plein-texte via index `tsvector` (migration SQL Prisma personnalisée).

---

## 5. API / Contrats (indicatif)

Style: Route Handlers REST (`/api/*`) + Server Actions pour formulaires admin. Réponses JSON, pagination par curseur.

### 5.1 Auth
- `POST /api/auth/login` — body `{ name, matricule }` → session (cookie httpOnly, secure) / JWT.
- `POST /api/auth/logout`
- `GET /api/auth/me`

### 5.2 Contenus (public)
- `GET /api/announcements?cursor=&limit=12&category=&q=`
- `GET /api/events?cursor=&limit=12&from=&to=&q=` (vue journal)
- `GET /api/internships?cursor=&limit=12&domain=&q=` (liste publique; champs sensibles limités)
- `GET /api/internships/:id` — **auth requise (STUDENT+)**.

### 5.3 Administration (ADMIN/SERVICE/ASSOCIATION)
- `POST /api/admin/contents` | `PATCH /api/admin/contents/:id` | `DELETE /api/admin/contents/:id`
- `POST /api/admin/contents/:id/publish` | `/expire` | `/archive`
- `POST /api/admin/media/upload` (multipart, type contrôlé) → optimisation → MinIO
- `GET /api/admin/users` | `PATCH /api/admin/users/:id/role`

### 5.4 Contrat de pagination
```json
{ "items": [/* ... */], "nextCursor": "cuid_or_ts", "hasMore": true }
```
- Par défaut `limit=12` (mobile), max `30`. Tri stable (publishedAt desc, id desc).
- **Cursor-based** (pas offset) pour éviter lenteurs sur grands volumes.

---

## 6. Authentification & Sécurité / Auth & Security

- **Identifiants:** `nom` + `matricule`. Le matricule est traité comme un mot de passe.
- **Stockage:** le matricule n'est **jamais** stocké en clair. Hash avec **Argon2id** (`argon2`), paramètres robustes (memory cost élevé, salt unique). Comparaison en temps constant.
- **Transport:** HTTPS/TLS obligatoire (Nginx/Traefik devant l'app). Cookies `httpOnly`, `secure`, `sameSite=lax`.
- **Session:** JWT signé (HS256/EdDSA, secret fort en env) ou session serveur opaque; expiration courte + rotation.
- **Autorisation (RBAC):** garde côté serveur sur chaque mutation/route protégée; les offres de stage exigent un utilisateur authentifié.
- **Protection:** rate limiting sur login, validation Zod, CSRF (pour formulaires), en-têtes de sécurité (CSP, HSTS), logs d'audit.
- **Fichiers:** whitelist MIME (image/jpeg,png,webp,avif,application/pdf), taille max (ex. 10 Mo image, 15 Mo PDF), nom d'objet aléatoire, scan basique/extension check.
- **Secrets:** variables d'environnement (`.env` non versionné), `.env.example` versionné. Jamais de secrets en Git.
- **Données personnelles:** minimisation (nom + hash matricule); droit de suppression/désactivation par admin.

---

## 7. Gestion des médias & MinIO / Media & MinIO

### 7.1 Stockage
- Buckets: `campus-public` (images annonces/événements publiés), `campus-private` (documents stages, PDFs protégés).
- Accès: public via URL pour médias publics; **URL présignée** (expiry court) pour ressources privées.

### 7.2 Compression maximale (images & documents)
- **Images (upload):** redimensionnement (max 1600px), conversion **WebP/AVIF**, qualité adaptative, suppression métadonnées EXIF; génération de variantes `thumb` (400px) et `medium` (1000px). Outil: `sharp`.
- **PDF:** optimisation/compression serveur (Ghostscript `-dPDFSETTINGS=/ebook` ou `qpdf --linearize`), linearization pour affichage rapide; rejet si au-delà du seuil après compression.
- **Pipeline:** upload → validation MIME/taille → optimisation → stockage MinIO → enregistrement `Media` (taille, checksum). Traitement asynchrone si fichier lourd (job/queue).
- **Serving:** `next/image` pour images (lazy, responsive), préchargement de la couverture événement uniquement.

---

## 8. Base de données: migrations & versioning / DB migrations & versioning

- **Outil:** Prisma Migrate.
- **Commandes:**
  - `npx prisma migrate dev --name <change>` (dev, génère SQL versionné)
  - `npx prisma migrate deploy` (staging/prod)
  - `npx prisma generate` (client)
- **Règles:** chaque changement de schéma = une migration SQL commitée dans `prisma/migrations/` (versionné Git). Jamais de modification manuelle en prod sans migration. Sauvegarde avant `migrate deploy`.
- **Seed:** `prisma/seed.ts` pour admin initial (matricule hashé) et catégories.
- **Indexation/perf:** index sur clés de liste/filtre; pagination curseur; limites de taille de page.

---

## 9. UI/UX & Design System — « MUR 04 — AFFICHAGE CAMPUS »

> **Référence normative complète :** `docs/design-system-mur04.md` (tokens, composants, écrans, checklist). Cette section en donne le résumé technique.

### 9.1 Principes directeurs (stricts)
- **Mobile-first:** référence 390px, puis enrichissement (borne/desktop).
- **Esthétique:** grille typographique suisse + imprimerie universitaire (risographie, fiches bristol) + signalétique architecturale.
- **Anti-IA (non négociable):** `border-radius: 0` partout ; contours francs `1.5px solid #121212` (internes 1px/1px dashed) ; ombres solides sans blur (`3px 3px 0 #121212`, press = `translate(2px,2px)` + `1px 1px`) ; **zéro dégradé, zéro glassmorphism, zéro ombre douce, zéro icône décorative**.
- **Couleur = signalétique uniquement:** rouge urgence, vert institutionnel/associatif, ocre administratif/scolarité.
- **Accessibilité:** contraste AA/AAA (cf. palette), focus visible 2px encre, cibles tactiles ≥ 44px, `prefers-reduced-motion`.

### 9.2 Direction visuelle par module (mapping MUR 04)
- **Annonces officielles:** fiches « affichage » (tampon catégorie/cote/heure, pied lieu + `LIRE LA FICHE →`).
- **Événements:** fiches « VIE ÉTUDIANTE/CULTURE » (tampon vert), détail affiche + QR transfert/agenda.
- **Stages:** fiches « STAGE » (tampon ocre/vert), méta mono (durée/lieu/deadline), détail derrière connexion.
- **États workflow:** tampons mono `BROUILLON / PUBLIÉ / EXPIRÉ / ARCHIVÉ`.

### 9.3 Système & implémentation
- **Tokens:** CSS variables `--bg-paper/#F4F1EA`, `--bg-cardboard/#EAE5D9`, `--ink-primary/#121212`, `--ink-muted/#4A4843`, `--stamp-red/green/ochre`, `--font-display/body/mono`, ombres `card/frame/cta` (voir doc).
- **Typo:** Space Grotesk 700 (titres/UPPERCASE), IBM Plex Sans 400/500/600 (corps), IBM Plex Mono 400/600/700 (méta/cotes/tabular-nums).
- **Composants:** `AfficheCard`, `FlashTicker`, `DossierTabs`, `OccupancyGauge`, `FilterBar`, `DetailDrawer`, `QRBlock`, `Pagination` (`CHARGER PLUS →`), `EmptyState`.
- **Écrans:** mobile 390px (header + flash + filtres + onglets dossier ; vues Babillard/Plan & Salles/Publier) ; Hall 16:9 grille 65/35 (vedette + flux/horloge/QR).
- **Perf UI:** `next/image` WebP/AVIF lazy, pas de carrousel lourd, rotation Hall légère (10s) désactivée si reduced-motion, pagination curseur.

---

## 10. Performance & anti-latence
- Pagination curseur sur toutes les listes (`limit` borné).
- RSC/SSR + cache (`revalidate`) pour pages publiques; `no-store` pour admin.
- Index DB + sélection de champs minimaux (pas de `body` dans les listes).
- Images optimisées (WebP/AVIF, tailles multiples, lazy).
- Compression HTTP (gzip/brotli) côté reverse proxy.
- Budgets: LCP < 2.5s mobile 4G, payload liste < 200KB (hors images).

---

## 11. Déploiement / Deployment (Contabo, Docker)

### 11.1 Conteneurs (docker-compose)
- `web` (Next.js, build standalone)
- `db` (PostgreSQL 16, volume persistant)
- `minio` (volume persistant) + `minio-console`
- `proxy` (Nginx/Traefik, TLS Let's Encrypt)

### 11.2 Environnements
- `dev` (local docker-compose), `staging` (optionnel), `prod` (Contabo VPS).
- Variables: `DATABASE_URL`, `MINIO_*`, `AUTH_SECRET`, `NEXTAUTH_URL`, etc. (`.env.example` fourni).

### 11.3 Git & CI/CD
- **Git**: branches `main` (prod), `develop` (intégration), `feature/*`.
- Commits conventionnels; PR/review.
- CI (GitHub Actions): lint, typecheck, build, `prisma migrate diff` (vérif), tests.
- CD: build image, `prisma migrate deploy` au démarrage/release, déploiement Contabo (SSH/docker compose).

### 11.4 Sauvegardes
- Dumps PostgreSQL planifiés; réplication/backup bucket MinIO; rétention définie.

---

## 12. MVP & Roadmap

### MVP (v1)
- Auth nom+matricule (Argon2id), rôles ADMIN/SERVICE/ASSOCIATION/STUDENT.
- CRUD + workflow DRAFT/PUBLISHED/EXPIRED pour annonces, événements, stages.
- Vue journal événements + vue iconique stages + listes paginées + filtres.
- Upload images/PDF vers MinIO avec compression/optimisation.
- Prisma migrations versionnées, Docker Compose, déploiement Contabo.

### v1.1+
- Notifications (email/push PWA), favoris, calendrier, recherche plein-texte avancée.
- Modération avancée, statistiques de consultation, i18n complète UI (FR/EN toggle).

---

## 13. Critères d'acceptation / Acceptance Criteria
- Une annonce/événement/stage peut être créé, publié, expiré et affiché selon rôle.
- Les listes sont paginées (cursor) et restent fluides sur mobile.
- Les images sont servies en WebP/AVIF redimensionnées; les PDF sont compressés.
- Le matricule n'est jamais stocké/loué en clair (hash Argon2id vérifié).
- Les migrations Prisma sont versionnées dans Git et appliquées via `migrate deploy`.
- Les vues respectent le style “journal” (événements) et “iconique” (stages) en mobile-first.
