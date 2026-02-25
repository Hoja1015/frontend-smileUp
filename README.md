# Résid'Up — Frontend Vue 3

## Installation

```bash
npm install
npm run dev
```

L'application sera accessible sur http://localhost:5173

## Pré-requis

Le backend Symfony doit tourner sur http://localhost:8000

## Corrections apportées

### Problèmes corrigés
- **XP/badges hardcodés** : suppression de toutes les valeurs par défaut non-nulles (`xp || 1380`, badges en dur, etc.)
- **Données statiques** : les activités, badges, classement viennent maintenant de l'API Symfony
- **Interface connecté/non-connecté** : deux interfaces distinctes
  - `/` → LandingView (page publique, sans menu)
  - `/connexion` → AuthView (login/register)
  - `/accueil`, `/activites`, etc. → pages privées (redirige vers login si non connecté)
- **Guard router bidirectionnel** : utilisateur connecté ne peut plus accéder à `/` ou `/connexion`

### Fichiers modifiés
| Fichier | Changement |
|---------|-----------|
| `src/router/index.ts` | Route `/` = landing, guard bidirectionnel |
| `src/stores/auth.ts` | Pas de valeurs XP/level par défaut |
| `src/stores/activities.ts` | Fetch API, plus de données hardcodées |
| `src/stores/leaderboard.ts` | Fetch API |
| `src/api/activities.api.ts` | Ajout `getBadgesApi` |
| `src/views/LandingView.vue` | **NOUVEAU** — page publique |
| `src/views/HomeView.vue` | Fetch API au montage |
| `src/views/ProfileView.vue` | Badges depuis API, plus de fallback `1380` |
| `src/views/ActivitiesView.vue` | Fetch API au montage |
| `src/views/LeaderBoardView.vue` | Fetch API, plus de joueurs hardcodés |
| `src/components/home/BadgesStrip.vue` | Reçoit badges en props |
| `src/components/home/HeroCard.vue` | XP réel, pas de fallback non-nul |
