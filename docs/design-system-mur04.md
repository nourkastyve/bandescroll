# MUR 04 — AFFICHAGE CAMPUS
## Spécification de design & directives d'implémentation (v1.0)

Ce document est la référence de design pour le Babillard Numérique du Campus. Il remplace la direction visuelle précédente. Toute nouvelle UI doit s'y conformer à l'identique.

L'esthétique repose sur la **grille typographique suisse**, l'**imprimerie universitaire** (risographie, fiches bristol) et la **signalétique architecturale**. Elle bannit tout effet numérique générique (**zéro dégradé, zéro flou/glassmorphism, zéro ombre douce, zéro icône décorative superflue**).

---

## 1. Principes directeurs & règles strictes (« Anti-IA »)

Quatre contraintes structurelles s'appliquent partout, sans exception :

- **Géométrie stricte (`border-radius: 0px`)** : Aucun coin arrondi. Tous les conteneurs, boutons, étiquettes, champs de formulaire et modales sont rectangulaires (angles à 90°).
- **Contours francs (`1.5px solid #121212`)** : Chaque bloc d'information est délimité par un filet continu noir d'encre. Séparations internes : `1px solid #121212` ou `1px dashed #121212`.
- **Ombres portées solides (hard shadows)** : Aucune diffusion (`blur: 0`). Décalage franc : `box-shadow: 3px 3px 0px #121212` (ou `6px 6px 0px #121212` pour le cadre mobile). Au survol/clic, l'élément s'enfonce : `transform: translate(2px, 2px); box-shadow: 1px 1px 0px #121212`.
- **Aucune couleur d'ornement** : La couleur sert uniquement à hiérarchiser l'urgence ou l'état d'une information (code signalétique).

Règles complémentaires :
- Pas de dégradés, pas de blur/backdrop-filter, pas d'ombres diffuses, pas d'icônes décoratives.
- Pas d'animations « bounce » ; transitions limitées à `120ms linear` (translate/opacity) pour l'enfoncement.
- Contraste AA minimum (AAA visé) ; cibles tactiles ≥ 44px sur mobile.

---

## 2. Palette chromatique (« Papier, Encre & Tampons »)

| Rôle | Token | HEX | Usage précis | Contraste sur `#F4F1EA` |
|---|---|---|---|---|
| Fond principal | `--bg-paper` | `#F4F1EA` | Arrière-plan général (papier non couché) | — |
| Surface secondaire | `--bg-cardboard` | `#EAE5D9` | Cartes, onglets inactifs, en-têtes de tableaux, zones de saisie | — |
| Encre principale | `--ink-primary` | `#121212` | Textes, bordures (1.5px), ombres, boutons primaires | 16.4:1 (AAA) |
| Encre secondaire | `--ink-muted` | `#4A4843` | Sous-titres, descriptions, labels de métadonnées | 8.2:1 (AAA) |
| Accent Urgence | `--stamp-red` | `#D9381E` | Alertes, annulations, actions critiques, bandeau flash | 4.6:1 (AA) |
| Accent Institutionnel | `--stamp-green` | `#1B4D3E` | Vie associative, confirmations, statut « Disponible/Calme » | 8.7:1 (AAA) |
| Accent Administratif | `--stamp-ochre` | `#E5A93C` | Scolarité, bourses, examens, affluence modérée (texte en `#121212`) | 8.9:1 (sur noir) |
| Papier pur | `--bg-white` | `#FFFFFF` | Fond QR codes, contraste maximal | 18.5:1 (AAA) |

Règle d'usage couleur : un seul accent signalétique par fiche/contexte ; jamais décoratif.

---

## 3. Système typographique & échelle

Trois familles (Google Fonts) :

1. **Titres & impact — `Space Grotesk` (700)**
   - Usage : titres d'affiches, en-têtes de sections, logo, compteurs géants (Hall).
   - Style : `UPPERCASE` pour titres principaux, `letter-spacing: -0.03em`, `line-height: 1.05`.
2. **Corps — `IBM Plex Sans` (400, 500, 600)**
   - Usage : résumés, descriptions, libellés de formulaires.
   - Style : `line-height: 1.45–1.5`, casse normale.
3. **Données techniques & index — `IBM Plex Mono` (400, 600, 700)**
   - Usage : cotes (`REF.014`), horaires (`14:00 — 17:30`), codes bâtiments, pourcentages, filtres, badges.
   - Style : `font-variant-numeric: tabular-nums`, `letter-spacing: 0.04em`.

### Échelle (référence)

| Élément | Mobile | Écran Hall (16:9) | Spec |
|---|---:|---:|---|
| Titre affiche | 20px (1.25rem) | 44–56px | Space Grotesk 700, lh 1.1 / 1.0 |
| Corps d'annonce | 14px (0.875rem) | 20px (vedette) | IBM Plex Sans 400, lh 1.45 |
| Badge / catégorie / cote | 11px (0.6875rem) | 11–12px | IBM Plex Mono 700, UPPERCASE, ls 0.06em |
| Horloge & métadonnées | 12px (0.75rem) | 12–14px | IBM Plex Mono 600 |
| Compteur géant (Hall) | — | 32px+ | Space Grotesk 700 |

---

## 4. Composants UI & anatomie

### A. Fiche d'annonce (Card / « Affiche »)
- **Conteneur** : fond `--bg-paper` (ou `--bg-cardboard` si épinglée), bordure `1.5px solid --ink-primary`, ombre `3px 3px 0px --ink-primary`, padding `14px`, radius `0`.
- **Meta-bar (haut)** : `space-between`.
  - Gauche : **tampon de catégorie** (rectangle plein). Urgence: fond `--stamp-red`/texte `#FFF`. Associatif: `--stamp-green`/`#FFF`. Administratif: `--stamp-ochre`/texte `--ink-primary`. Padding `2px 6px`, `IBM Plex Mono 700 10px` UPPERCASE.
  - Droite : **cote & heure** en `IBM Plex Mono 600 11px` (ex: `REF.014 • IL Y A 12 MIN`).
- **Corps** : titre `Space Grotesk 700 18px` (lh 1.1) + résumé 2 lignes max `IBM Plex Sans 400 13px` couleur `--ink-muted`.
- **Pied** : séparé par `1px dashed --ink-primary` (`padding-top: 8px`, `margin-top: 10px`). Lieu précis à gauche (`AMPHI B — SCIENCES`), action textuelle soulignée à droite (`LIRE LA FICHE →`).

### B. Bandeau Flash Urgence (Ticker)
- Barre pleine largeur, hauteur `32px`, fond `--stamp-red`, texte `#FFFFFF`, bordure inférieure `1.5px solid --ink-primary`.
- Étiquette fixe gauche sur fond `--ink-primary` texte `#FFF` (`FLASH`), suivie d'un texte défilant continu (marquee) en `IBM Plex Mono 600 11px UPPERCASE`.

### C. Onglets de dossier (Navigation mobile)
- Imitation d'intercalaires cartonnés, bas d'écran, hauteur `52px`, bordure supérieure `1.5px solid --ink-primary`.
- **Inactif** : fond `--bg-cardboard`, texte `--ink-muted`, séparateurs verticaux `1.5px solid --ink-primary`.
- **Actif** : fond `--ink-primary`, texte `--bg-paper` (inversion).
- 3 entrées : `01. BABILLARD`, `02. PLAN & SALLES`, `03. PUBLIER`.

### D. Jauges d'occupation (Plan & Salles)
- Boîte rectangulaire `height: 14px`, bordure `1.5px solid --ink-primary`, fond `#FFFFFF`, remplissage plein (sans transition floue).
  - `< 50%` : `--stamp-green` (Disponible/Calme)
  - `50–80%` : `--stamp-ochre` (Affluence modérée)
  - `> 80%` : `--stamp-red` (Saturé)
- Pourcentage exact à droite en `IBM Plex Mono 700` (ex: `84% — SATURÉ`).

### E. Boutons
- Rectangulaires (`radius: 0`), bordure `1.5px solid --ink-primary`, ombre `3px 3px 0px --ink-primary`, min-height `44px`, `IBM Plex Mono 700` 12px UPPERCASE.
- **Primaire** : fond `--ink-primary`, texte `--bg-paper`.
- **Critique/CTA publier** : fond `--ink-primary`, texte `--bg-paper`, ombre `3px 3px 0px --stamp-red`.
- **Secondaire** : fond transparent/`--bg-paper`, texte `--ink-primary`.
- **État pressé** : `translate(2px,2px)` + `box-shadow: 1px 1px 0px --ink-primary`.

### F. Champs de formulaire
- Fond `--bg-cardboard` (ou `#FFF`), bordure `1.5px solid --ink-primary`, radius `0`, padding `10px 12px`, `IBM Plex Sans 400 14px`.
- Label : `IBM Plex Mono 600 11px` UPPERCASE, `--ink-muted`, espacement `6px`.
- Focus : outline `2px solid --ink-primary` décalé `1px` (pas de glow).

### G. QR Code & transfert
- QR vectoriel (SVG) sur fond `--bg-white`, encadré `1.5px solid --ink-primary`, marge intérieure (quiet zone) 8px.
- Libellé : `IBM Plex Mono 600 10px` UPPERCASE (`SCANNER POUR EMPORTER`).

---

## 5. Architecture des écrans

### 1) Mobile (référence 390px)

**En-tête fixe (Header)**
- Ligne 1 : logotype carré noir (`M04`) + titre `MUR 04 // CAMPUS` + sélecteur campus (`TOUS`, `SCIENCES`, `LETTRES`, `DROIT`) en menu déroulant encadré `1.5px solid --ink-primary`.
- Ligne 2 : bandeau Flash Urgence (`--stamp-red`).
- Ligne 3 : barre de filtres horizontale scrollable (`TOUT`, `URGENCE`, `SCOLARITÉ`, `VIE ÉTUDIANTE`, `ÉPINGLÉS`) en boutons rectangulaires `1px solid --ink-primary`.

**Contenu défilant**
- **Vue 01 — `BABILLARD`** : liste verticale d'affiches (espacement 12px) précédée d'un compteur (`AFFICHAGE DE 06 NOTES ACTIVES`). Clic → **tiroir de détail (Drawer)** couvrant 85% de l'écran : texte intégral, organisateur, bouton `ÉPINGLER AU DOSSIER`, QR code SVG (transfert/agenda).
- **Vue 02 — `PLAN & SALLES`** : carte vectorielle SVG schématique (bâtiments en blocs géométriques noir/gris avec coordonnées) + liste des lieux (BU, Resto U Central, Hall Sciences, Espace Co-working) avec jauges d'occupation temps réel.
- **Vue 03 — `PUBLIER`** : formulaire en grille (Catégorie, Campus, Titre court, Lieu/Horaire, Détails) + bouton pleine largeur `PUBLIER SUR LE MUR →` (primaire, ombre `3px 3px 0px --stamp-red`).

### 2) Écran Hall / Borne numérique (16:9 paysage)

Grille asymétrique suisse **65% / 35%** séparée par un filet vertical `2px solid --ink-primary`.

- **Colonne gauche (65% — Affiche vedette)** : rotation auto toutes les 10s. Haut: tampon catégorie géant + index (`AFFICHE 02 / 06`). Centre: titre monumental (48px), description (20px), encart lieu/heure encadré. Bas: barre de progression linéaire (`height: 6px`, remplissage `--stamp-red` sur fond `--bg-cardboard`) indiquant le temps restant.
- **Colonne droite (35% — Flux & synchronisation)** : 3 blocs horizontaux séparés par filets.
  1. Horloge & météo campus en `Space Grotesk 700 32px`.
  2. Fil continu des alertes (liste compacte des 4 prochaines annonces : numéro + titre).
  3. Encart QR code (`SCANNER POUR EMPORTER CETTE AFFICHE`) sur fond `--bg-white` bordé de noir.

---

## 6. Tokens CSS (référence d'implémentation)

```css
:root {
  /* Couleurs */
  --bg-paper: #F4F1EA;
  --bg-cardboard: #EAE5D9;
  --bg-white: #FFFFFF;
  --ink-primary: #121212;
  --ink-muted: #4A4843;
  --stamp-red: #D9381E;
  --stamp-green: #1B4D3E;
  --stamp-ochre: #E5A93C;

  /* Typographie */
  --font-display: 'Space Grotesk', sans-serif;
  --font-body: 'IBM Plex Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;

  /* Structure & bordures */
  --border-thick: 1.5px solid #121212;
  --border-thin: 1px solid #121212;
  --border-dashed: 1px dashed #121212;
  --radius-none: 0px;

  /* Ombres franches */
  --shadow-card: 3px 3px 0px #121212;
  --shadow-frame: 6px 6px 0px #121212;
  --shadow-cta: 3px 3px 0px #D9381E;

  /* Layout */
  --touch-min: 44px;
}

* { border-radius: 0 !important; }
```

### Mapping Tailwind (à appliquer dans `tailwind.config.ts`)
```ts
// colors
paper: { DEFAULT: '#F4F1EA', cardboard: '#EAE5D9', white: '#FFFFFF' }
ink: { DEFAULT: '#121212', muted: '#4A4843' }
stamp: { red: '#D9381E', green: '#1B4D3E', ochre: '#E5A93C' }
// fontFamily
display: ['var(--font-display)']
body: ['var(--font-body)']
mono: ['var(--font-mono)']
// boxShadow
card: '3px 3px 0px #121212'
frame: '6px 6px 0px #121212'
cta: '3px 3px 0px #D9381E'
press: '1px 1px 0px #121212'
```

---

## 7. Mapping fonctionnel (produit) → design MUR 04

| Fonction produit | Traitement MUR 04 |
|---|---|
| Annonces officielles | Fiches « AFFICHAGE » (tampon selon catégorie: urgence=rouge, scolarité=ocre, info=vert) |
| Événements associatifs | Fiches « VIE ÉTUDIANTE/CULTURE » (tampon vert), vue détail type affiche + QR |
| Offres de stage | Fiches « STAGE » (tampon ocre/vert selon domaine) avec méta mono (durée, lieu, deadline) ; détail derrière connexion |
| Statuts workflow | Tampons/labels mono : `BROUILLON`, `PUBLIÉ`, `EXPIRÉ`, `ARCHIVÉ` |
| Pagination | Bouton rectangulaire `CHARGER PLUS →` (pas d'infinite-scroll automatique) |

---

## 8. Accessibilité & performance (non négociables)

- Contraste conforme (voir tableau §2) ; ne jamais mettre du texte clair sur `--stamp-ochre` (utiliser `--ink-primary`).
- Focus visible (outline encre 2px) ; navigation clavier complète ; ordre DOM logique.
- Cibles tactiles ≥ 44px ; zones de filtre scrollables au pouce.
- Images via `next/image` (WebP/AVIF, lazy) ; pas de carrousel lourd ; rotation Hall en CSS/JS léger.
- `prefers-reduced-motion`: désactiver marquee/rotation auto.
- Pagination curseur maintenue (anti-latence).

---

## 9. Checklist d'acceptation visuelle

- [ ] Aucun `border-radius` > 0, aucun gradient, aucun blur, aucune ombre diffuse.
- [ ] Toutes les bordures utilisent `--ink-primary` (1.5px/1px/1px dashed).
- [ ] Ombres = décalage franc uniquement ; état pressé enfoncé.
- [ ] Typo titres = Space Grotesk 700 UPPERCASE ; corps = IBM Plex Sans ; méta = IBM Plex Mono.
- [ ] Couleurs limitées aux tokens papier/encre/tampons ; couleur = signalétique uniquement.
- [ ] Mobile 390px conforme (header + flash + filtres + onglets dossier) ; Hall 16:9 en grille 65/35.
