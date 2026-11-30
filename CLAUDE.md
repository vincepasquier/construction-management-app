# Dépôt construction-management-app

Trois applications cohabitent ici. **Tout le travail se fait dans `prism/`.**

| Dossier | Rôle | Règle |
|---|---|---|
| `prism/` | PRISM, l'application actuelle (socle groupe + verticale construction) | C'est ici qu'on travaille |
| `plateforme/` | Chantier+, la preuve de concept d'origine | Référence : ne pas modifier |
| racine (`app.js`, `components/`, `utils/`…) | Première maquette | Référence : ne pas modifier |

À lire avant de commencer : `prism/docs/CAHIER-DES-CHARGES.md` (ce que fait l'application, ses règles, ce
qui manque, la suite proposée) et `prism/README.md` (lancement, architecture, limites).

## Commandes (dans `prism/`)

```bash
npm install
npm run dev              # application http://localhost:5173 + relais IA http://localhost:8787
npm run typecheck && npm run lint && npm test && npm run build   # les quatre contrôles de l'intégration continue
npm run pret-a-lancer    # recompile pret-a-lancer/ (ce que l'utilisateur lance sous Windows par LANCER.bat)
npm run artefact         # version sans serveur, en une page : dist-artefact/ + artefact/prism.html
npm run verifier -- http://localhost:8790          # tournée de tous les écrans dans un navigateur (voir l'en-tête du script)
npm run verifier:artefact                          # la version artefact, avec une visionneuse simulée
SORTIE_EXEMPLES=../exemples npx vitest run src/donnees/demo/portefeuille/exemples   # écrit les documents Word d'exemple
```

Les deux scripts `verifier` demandent Playwright, qui n'est pas une dépendance du projet (voir leur en-tête).

## Règles d'architecture — à respecter

- **Toute écriture passe par le dépôt** (`src/donnees/depot.ts`). Aucun écran n'écrit dans le stockage. Le dépôt
  vérifie le droit (`autoriser`), applique les règles d'intégrité (`src/donnees/regles.ts`), journalise, puis
  enregistre. Une nouvelle règle de gestion se met là, avec son test, pas dans un composant.
- **`src/domaine/` reste pur** : ni React ni stockage. Toute règle de calcul y vit et y est testée.
- **Un droit se demande à `peut()`** (`src/domaine/socle/droits.ts`) : l'interface, la recherche et le dépôt
  utilisent la même fonction.
- **Une nouvelle collection** se déclare dans `src/donnees/schema.ts` (module, libellé, rattachement à un projet,
  sensible, personnelle).
- **Le moteur financier** (`src/domaine/lib/budget.ts`, `finance.ts`) et la lecture SIA 451 / CRBX sont repris de
  Chantier+ à l'identique ; un test de parité le vérifie. Ne pas les réécrire sans raison ni sans ce test.
- **Les renvois à la SIA 118** sont tous dans `src/domaine/lib/sia118.ts`. Les documents renvoient à la norme
  sans en reproduire le texte.
- **Ce qui dépend de l'hôte** (poste avec serveur local, ou artefact sans serveur) passe par `src/app/hote.ts`.
- **Les données de démonstration** sont construites à travers le dépôt, avec les mêmes fonctions que les écrans
  (`src/donnees/demo/portefeuille/`). Dates relatives au jour du chargement.

## Conventions

- Tout est en français : interface, noms de fichiers, de fonctions et de variables, commentaires, messages de
  commit. Les commentaires disent le pourquoi, pas le quoi.
- TypeScript strict, pas de `any`. Montants en CHF hors TVA. Dates au format `AAAA-MM-JJ`.
- Interface : composants de `src/app/ui/`, tableau commun `src/app/table/`, formulaire commun
  `src/app/formulaire/`. Pas de `confirm()` ni d'`alert()` natifs. Un contenu large défile dans son cadre et
  n'élargit jamais la page (vérifié au téléphone par la tournée).
- Chaque changement de comportement vient avec son test (vitest ; `@vitest-environment jsdom` en tête de fichier
  pour les tests de composants).

## Avant d'envoyer

1. Les quatre contrôles passent.
2. Si l'interface a changé : `npm run pret-a-lancer` puis la tournée `npm run verifier`.
3. Si `src/app/hote.ts`, le routage, les téléchargements ou l'assistant ont changé : `npm run artefact` puis
   `npm run verifier:artefact`.
4. `pret-a-lancer/` recompilé est versionné avec le changement ; `README.md`, le cahier des charges, les notes
   de version (`src/modules/administration/versions.ts`) et la table de couverture
   (`src/domaine/socle/exigences.ts`) sont mis à jour s'ils décrivent ce qui a changé.

## Contraintes permanentes

- **Aucune donnée réelle dans le dépôt** : ni fichier CRBX ou classeur d'un vrai projet, ni nom de personne ou
  d'entreprise réelle, ni texte des documents internes du groupe. Les six directions (DG, DGC, DFI, DEN, DDE,
  DSE) sont celles du groupe ; tout le reste de la démonstration est inventé. « Schiffenen–Morat » est le nom
  d'un projet public repris à la demande ; son contenu est fictif.
- **Dire les limites telles qu'elles sont** : une source simulée s'appelle simulée, un droit appliqué dans le
  navigateur n'est pas une sécurité, une référence de norme non contrôlée est signalée comme telle.
- La clé de l'assistant IA reste sur le serveur local ; hors du poste, `/api/*` répond 403 (sauf `/api/sante`).
- Pas de pull request sans demande explicite. Ne pas pousser sur une autre branche que celle convenue.
