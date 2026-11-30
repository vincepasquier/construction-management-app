# PRISM — Cahier des charges

| | |
|---|---|
| Objet | Plateforme de pilotage, de reporting et de gestion intégrée des projets |
| Version de l'application décrite | 0.9 (preuve de concept) |
| Date | 30.11.2026 |
| Statut | Document de travail : il décrit ce que l'application fait aujourd'hui, ses règles, ce qui manque et la suite proposée |

**Comment lire ce document.** Les chapitres 1 à 12 fixent ce que l'application doit faire et fait : toute
phrase au présent décrit un comportement en place et vérifiable dans le code. Le chapitre 13 dit ce qui
n'est pas fait. Le chapitre 14 est une **proposition** de suite, à arbitrer. L'annexe A donne l'état de
chacune des exigences du cahier des charges du groupe ; elle est tirée de la table que l'application
affiche (`src/domaine/socle/exigences.ts`), qui fait foi.

---

## 1. Objet et contexte

Le groupe conduit des projets de natures très différentes : ouvrages et réseaux d'énergie, projets
numériques, investissements, projets d'organisation. Il lui faut un outil unique pour les suivre, avec les
mêmes notions partout (mandat, phases, finances, risques, décisions) et un niveau de détail propre aux
projets de construction.

PRISM répond par deux étages :

- un **socle groupe**, valable pour tout projet : portefeuille, fiche projet, finances en synthèse, risques,
  planification, mandat, rapports, décisions, comité d'investissement, collaboration, traçabilité, archivage ;
- une **verticale construction**, activée par le type de projet : finances par position budgétaire, appels
  d'offres, contrats, suivi de chantier, autorisations et foncier.

L'application est la réécriture de Chantier+ (`plateforme/`, conservée comme référence). Elle est une
**preuve de concept** : elle montre le fonctionnement complet sur des données fictives, et ses données
vivent dans le navigateur de chaque poste.

## 2. Périmètre

**Dans le périmètre**

- Tous les types de projet du groupe : construction et infrastructure, numérique, investissement,
  organisation et amélioration continue.
- Le cycle complet d'un projet : idée, mandat, études, appels d'offres, réalisation, réceptions, clôture,
  archivage.
- Les lectures de groupe : Finance, PMO, Direction, Conseil d'administration, Risques.
- Deux façons de l'utiliser : installée sur un poste (dossier `pret-a-lancer/`, lancé par `LANCER.bat`), ou
  publiée en une page sans serveur (artefact claude.ai).

**Hors du périmètre de la preuve de concept**

- Un serveur de données commun, l'authentification par l'annuaire du groupe, la vérification des droits côté
  serveur, le chiffrement, les sauvegardes automatiques, la supervision, les environnements séparés.
- Les raccordements réels aux systèmes du groupe (comptabilité, messagerie, signature électronique) : ils
  sont simulés derrière des interfaces remplaçables.
- L'établissement des soumissions (il reste dans le logiciel de devis ; PRISM lit ses fichiers).

**Contraintes**

- Poste Windows sans droit d'installation : l'application se lance avec Node.js seul.
- Aucune donnée réelle dans le dépôt de code.
- Interface en français.

## 3. Utilisateurs, profils et accès

### 3.1 Profils

Dix profils fixent le niveau d'accès (aucun, lecture, modification) à chacun des 22 modules.

| Profil | Rôle |
|---|---|
| Administrateur | Tous les droits, y compris la gestion des accès et l'administration |
| PMO | Gouvernance du portefeuille : mandats, rapports, ComInv, référentiels |
| Finance | Contrôle de gestion : finances de tous les projets, conditions ComInv |
| Direction | Consultation de l'ensemble, arbitrages et validations |
| ComInv | Membre du comité d'investissement : décisions et notes de séance |
| Directeur de projet | Pilote ses projets : modification de tous les modules métier |
| Responsable de lot | Modifie les données de ses lots ; finances et contrats en lecture |
| Collaborateur | Suit le projet, met à jour ses tâches, le planning et les documents |
| Lecture seule | Consulte le projet sans rien modifier (par exemple le maître d'ouvrage) |
| Externe | Accès restreint : tâches, validations et documents qui le concernent |

La matrice complète est dans `src/domaine/socle/droits.ts` (`DROITS_PROFIL`) et se règle par personne dans
*Gestion des accès*.

### 3.2 Périmètre

- Une personne voit les projets de son périmètre : projets attribués, direction, et niveau de
  confidentialité maximal (Public, Interne, Confidentiel, Strictement confidentiel).
- Un responsable de lot peut restreindre l'affichage à ses lots (« Mes lots »).
- Les notes de suivi d'un projet ont trois canaux à visibilité distincte : Responsable de projet, PMO,
  Finance / ComInv.
- Une décision marquée restreinte (note de travail du comité) n'est visible que des profils qui y ont droit.
- Une personne hors périmètre peut demander l'accès à un projet ; la demande est décidée par qui en a le droit.
- Une délégation transmet les validations d'une personne absente à une autre, pour une période.

### 3.3 Règle unique

Un droit se demande à une seule fonction, `peut(personne, action, module, projet)`. L'interface, la
recherche globale, l'assistant IA et le dépôt de données l'utilisent tous : ce qu'une personne ne peut pas
lire n'apparaît ni à l'écran, ni dans la recherche, ni dans les réponses de l'assistant.

> **Limite.** L'utilisateur se choisit dans la barre du haut et les droits sont appliqués dans le navigateur.
> Ils montrent le fonctionnement ; ils ne constituent pas une sécurité tant qu'il n'y a ni authentification
> ni serveur.

## 4. Principes transverses

Ces principes valent pour tous les modules.

| N° | Principe |
|---|---|
| P-01 | **Un seul point d'écriture.** Toute création, modification ou suppression passe par le dépôt, qui vérifie le droit, applique les règles d'intégrité, journalise, puis enregistre seulement ce qui a changé. |
| P-02 | **Tout est tracé.** Chaque écriture laisse au journal l'auteur, la date, l'objet, l'ancienne et la nouvelle valeur, et le motif quand il est exigé. Chaque export de fichier y est consigné. |
| P-03 | **L'origine de chaque donnée est visible** : reprise de la source, calculée, ou saisie, avec la date de la dernière synchronisation. |
| P-04 | **Une seule lecture financière.** Portefeuille et vues de groupe lisent une synthèse (budget initial, approuvé, engagé, réalisé, atterrissage). Elle est calculée par position pour un projet de construction, et vient de la source comptable pour les autres. |
| P-05 | **Les modules suivent le type de projet.** Un projet numérique ne voit pas les appels d'offres ni le chantier. |
| P-06 | **Ce qui est arrêté est figé** : clôture mensuelle, période financière, mandat signé, journée de chantier verrouillée, bon de régie validé, projet archivé. |
| P-07 | **La dernière action s'annule**, et l'historique de chaque objet se consulte. |
| P-08 | **Un seul tableau et un seul formulaire** dans toute l'application : tri, filtres, regroupements, colonnes, vues enregistrées, saisie en ligne, collage depuis Excel, export. |
| P-09 | **Les limites sont dites** : une source simulée est nommée simulée à l'écran. |

## 5. Socle groupe — exigences fonctionnelles

Entre parenthèses : la famille d'exigences du groupe (annexe A) et l'emplacement dans l'application.

### 5.1 Mon travail (PIL — `/`)

- Présente à la personne connectée ce qui l'attend : validations à donner, tâches ouvertes avec leur
  échéance, risques dont elle répond, ses projets avec leur santé et leur atterrissage.
- Signale les demandes d'accès à décider et l'absence de sauvegarde récente.

### 5.2 Portefeuille (PIL — `/portefeuille`)

- Liste et tuiles des projets du périmètre : code, santé, statut, direction, responsable, budget approuvé,
  atterrissage, écart, avancement.
- Filtres par direction, portefeuille, type et statut ; regroupements ; colonnes au choix ; vues enregistrées
  par personne ; total en pied de tableau ; export Excel.
- Ajout d'un projet à partir de son numéro dans la source, avec reprise de ses sous-projets, ou reprise de
  la structure d'un projet existant.
- Les sous-projets se consolident dans leur parent sans double compte.

### 5.3 Fiche projet (PRJ — `/projets/:id`)

- Une page, imprimable : identité, statut, priorité, classification, direction, portefeuille, programme,
  responsable, sponsor, dates, compte analytique, champs propres au type de projet.
- Indicateurs financiers avec leur origine ; frise des phases ; prochains jalons ; risques majeurs ; points
  d'attention calculés (avenant en attente, facture reçue, réserve en retard, garantie proche de son terme…).
- Notes de suivi par canal et discussion avec mentions.
- La santé du projet (Conforme, À surveiller, Critique) découle de l'écart d'atterrissage et des retards,
  selon les seuils de la configuration.

### 5.4 Finances en synthèse (FIN — `/projets/:id/finances`, `/pilotage`)

- Budget initial, approuvé, engagé, réalisé, payé, atterrissage, écart ; valeurs de la source comptable en
  regard du calcul, avec l'écart entre les deux.
- **Périodes financières** : chaque mois, la situation est arrêtée et devient une photo. Si l'atterrissage a
  varié de plus que le seuil (2 % par défaut), le responsable doit commenter la variation.
- **Scénarios d'atterrissage** (favorable, défavorable) détaillés par ligne, validés ou non.
- Atterrissage saisi et commenté pour les projets sans calcul par position.
- Consolidation par direction, portefeuille, programme, type, année.

### 5.5 Risques et opportunités (RIS — `/projets/:id/risques`)

- Registre : cause, événement, conséquence, catégorie, probabilité et impact de 1 à 5, impact financier,
  propriétaire, stratégie, mesures, échéance, criticité brute et résiduelle.
- Matrice 5 × 5 cliquable ; seuils de criticité réglés dans la configuration (modéré 4, élevé 9, critique 15).
- Revues datées ; un risque non revu depuis plus de 90 jours est signalé.
- Exposition pondérée (impact × probabilité) ; vue par responsable ; vue de groupe des risques.
- Suggestion de risques par l'assistant, que l'utilisateur garde ou écarte un par un.

### 5.6 Planification et ressources (PLA — `/projets/:id/planning`, `/ressources`)

- Planning en tâches avec dépendances et avancement ; jalons avec date prévue, date actuelle et date réelle,
  donc glissement mesuré.
- Frise des phases par projet et par lot ; calendrier.
- Affectations en pourcentage par personne et par projet ; plan de charge sur douze mois avec la surcharge
  mise en évidence.
- Estimation de la charge en jours-hommes par phase, direction et compétence ; capacité par direction ;
  comparaison charge / capacité.
- Import d'un export Microsoft Planner ; lien vers le plan.

### 5.7 Tâches (`/projets/:id/taches`)

- Actions attribuées, avec priorité, échéance, statut et origine (suivi du projet, séance, constat…).

### 5.8 Organisation et parties prenantes (PAR — `/projets/:id/organisation`, `/entreprises`)

- Organigramme du projet, imprimable ; parties prenantes avec leur rôle et leur attente.
- Carnet des entreprises et des mandataires, avec leurs spécialités et leurs contacts ; import de contacts.

### 5.9 Mandat de projet et phases (MAN — `/projets/:id/mandat`)

- Mandat selon la trame du groupe : identification, parties prenantes, motifs, contexte et bénéfices,
  périmètre et exclusions, objectifs avec critère de réussite et approbateur, jalons et livrables par phase,
  budget, impacts, projets connexes, préavis du comité d'investissement.
- Cycle : Brouillon → Soumis → Signé (ou Refusé). Signataires : commanditaire, chef de projet, et le client
  s'il est désigné. Un mandat signé reçoit une empreinte et ne se modifie plus : on en crée une nouvelle
  version, l'ancienne passe à Remplacé.
- Export Word.
- Passages de phase : décision datée d'un organe (accordé, accordé avec réserves, reporté, refusé), avec ses
  conditions suivies jusqu'à leur levée.

> La signature est simulée : l'utilisateur choisi dans la barre du haut signe pour son rôle.

### 5.10 Rapports et indice de complétude (RAP — `/projets/:id/rapports`)

- Rapport de phase et rapport de clôture, par rubriques (résumé, objectifs, finances, planning, qualité,
  enseignements, transfert, reste à faire). Cycle : Brouillon → En revue → Validé (ou Refusé).
- À la soumission, les indicateurs du projet sont figés dans le rapport : il reste lisible tel qu'il a été
  présenté.
- **Indice de complétude** sur deux axes (documentaire, qualité des données), calculé à partir de critères
  pondérés et réglables : responsable désigné, champs obligatoires, situation financière arrêtée, risques
  revus, jalons à jour, mandat signé, rapport par phase terminée, parties prenantes, conditions suivies.
- Appréciation du PMO sur le projet.

### 5.11 Séances, décisions et comité d'investissement (COM — `/cominv`, `/projets/:id/decisions`)

- Quatre types de séance : comité d'investissement, comité de pilotage, séance de chantier, autre.
- Une séance porte des points numérotés ; chaque point est une information, une décision, une tâche ou une
  note de travail. Les points restés ouverts sont repris à la séance suivante de la même série.
- À l'enregistrement d'une séance tenue, ses décisions entrent au registre des décisions et ses tâches dans
  les tâches du projet.
- Décision : statut (approuvée, reportée, refusée), montant, conditions. Chaque condition est suivie jusqu'à
  sa levée, avec son responsable et son délai.
- Procès-verbal en Word.

### 5.12 Collaboration et validations (COL — `/projets/:id/validations`)

- Commentaires sur tout objet, avec mentions ; notifications dans l'application.
- Circuits de validation séquentiels ou parallèles, par type d'objet (document, facture, avenant, mutation),
  selon des modèles et des seuils de compétence (par exemple une facture dès 250'000 CHF suit un circuit plus
  long).
- Historique de chaque circuit ; délégations.

> Les canaux Teams et courriel sont simulés : l'application montre ce qui partirait.

### 5.13 Documents (DOC — `/projets/:id/documents`)

- Registre : nom, catégorie, version, date, auteur, source (lien ou fichier), circuit de validation éventuel.
- Navigateur SharePoint dans le contexte du projet, dès qu'une inscription d'application est renseignée.

### 5.14 Recherche (REC — Ctrl+K)

- Recherche globale par mots sur les projets, documents, risques, décisions, notes, contacts ; les résultats
  respectent les droits ; recherches enregistrées.

### 5.15 Pilotage de groupe (PIL — `/pilotage`)

- Cinq lectures de la même base : **Finance** (synthèse par direction, arrêt de la période pour le
  portefeuille, budget et réalisé par année), **PMO** (complétude, mandats, rapports, jalons),
  **Direction** (son périmètre), **Risques** (risques majeurs du groupe), **Conseil d'administration**
  (projets marqués pour son suivi).

### 5.16 Traçabilité, qualité et archivage (AUD, ARC — `/projets/:id/historique`, `/archives`, `/administration`)

- Journal d'audit consultable, filtrable et exportable ; historique par objet ; annulation de la dernière
  action.
- Contrôle de la qualité des données : anomalies bloquantes et avertissements par projet.
- **Archivage** : le projet et tout ce qui lui est rattaché sont écrits dans un fichier JSON au format
  ouvert, scellé par une empreinte SHA-256 et inscrit au registre avec son manifeste. Le projet archivé est
  figé. L'archive se consulte dans un lecteur, se recherche, se contrôle (empreinte recalculée, contrôle
  daté), se télécharge, se désarchive avec motif, et s'élimine après la durée de conservation (10 ans par
  défaut).
- Sauvegarde et restauration manuelles de toute la base ; écran de secours si l'application ne s'ouvre pas.

### 5.17 Administration (ADM — `/administration`, `/acces`)

- Référentiels : directions, portefeuilles, programmes, types de projet (modules actifs, phases, champs
  propres, champs obligatoires, mode financier).
- Configuration versionnée, avec brouillon, mesure de l'effet sur les projets, puis publication : seuils de
  santé, matrice des risques, seuil de variation, délai de revue des risques, durée de conservation,
  critères de complétude, modèles de circuits, compétences, classifications.
- Connecteurs et état des synchronisations ; qualité des données ; journal ; couverture des exigences du
  groupe (export Excel) ; notes de version ; sauvegarde.
- Gestion des accès : profil, modules, projets, directions et niveau de confidentialité par personne.

### 5.18 Assistant IA

- Répond aux questions sur le projet ouvert à partir de ses données, réduites à ce que l'utilisateur a le
  droit de lire ; rédige courriers, ordres du jour, synthèses ; propose des risques ; lit un chiffrage de
  format quelconque pour en tirer des positions budgétaires (version installée seulement).
- Sur le poste, les demandes passent par le serveur local, qui détient la clé ; le modèle se règle par la
  variable `PRISM_MODELE`. En artefact, elles passent par le compte Claude de la personne, avec son accord.
- Les consignes données au modèle sont un seul texte, `src/domaine/ia/consignes.ts`.

## 6. Verticale construction — exigences fonctionnelles

Active pour le type de projet « Construction et infrastructure ».

### 6.1 Finances par position (`/projets/:id/finances`)

- Budget par position (code de frais, désignation propre au projet, lot, groupe, étape).
- Définitions, appliquées par position puis sommées :

| Valeur | Définition |
|---|---|
| Budget révisé | Budget initial + mutations validées |
| Engagé | Commandes (montant initial + avenants approuvés) + factures hors commande |
| Attendu | Offres en cours, reçues ou retenues + avenants demandés + meilleure offre des appels d'offres en cours |
| Reste à engager | Selon la règle choisie pour la position |
| Ajustements | Estimations, plus-values, risques et corrections pondérés par leur probabilité, moins les opportunités |
| Atterrissage | Engagé + attendu + reste à engager + ajustements |
| Écart | Budget révisé − atterrissage (négatif : dépassement) |

- Mutations budgétaires équilibrées entre positions, soumises à validation ; réserve pour divers et imprévus
  suivie (révisée, consommée, disponible).
- Prévisions : offres attendues, ajustements, atterrissage probable et défavorable.
- Factures hors commande ; rapprochement avec les factures de la source.
- **Clôture mensuelle** : photo de toutes les positions ; décomposition de la variation d'atterrissage
  depuis la clôture précédente ; positions qui ont le plus varié ; positions en dépassement.
- Récapitulatif par lot ; courbe de dépenses planifié / facturé ; rapport mensuel imprimable.
- Imports : classeur de suivi financier, export de factures, chiffrage lu par l'IA ; contrôle des totaux
  avant import.

### 6.2 Appels d'offres (`/projets/:id/appels-offres`)

- Parcours d'un marché en sept étapes, avec la prochaine action proposée : descriptif, consultation, offres,
  adjudication, contrat, facturation, clôture.
- Descriptif par positions du catalogue des articles normalisés ; lecture des fichiers d'échange SIA 451 et
  CRBX, pour le descriptif comme pour les offres.
- Comparatif des prix unitaires : prix le plus bas mis en évidence, écart de plus de 30 % par rapport à la
  médiane signalé, rabais et escompte, export.
- Évaluation multicritère pondérée ; adjudication au mieux-disant ; création du contrat à l'adjudication.
- Marché de gré à gré sans mise en concurrence.

### 6.3 Contrats, avenants et factures (`/projets/:id/contrats`)

- Contrat d'entreprise, de fourniture ou de mandat, rattaché à une position budgétaire et à un lot.
- Conditions : nature des prix, délais, peine conventionnelle, modalités de paiement, retenue, sûreté,
  direction des travaux ; pour un mandat, règlement SIA applicable et phases confiées.
- Avenants avec motif et effet sur le délai, soumis à validation ; montant actualisé et montant en attente.
- Factures et situations : hors taxe, taxe comprise, cumul, échéance, statut (reçue, contrôlée, approuvée,
  payée), retenue de garantie calculée sur les acomptes, décompte final.
- Documents Word : contrat, avenant.

### 6.4 Suivi de chantier (`/projets/:id/chantier`)

Pensé pour la saisie sur place, au téléphone.

- **Journal** : une entrée par jour (météo, température, effectifs, travaux, événements, photographies).
  Une journée se verrouille après sept jours ; seule une réouverture motivée par un administrateur reste
  possible.
- **Séances de chantier et procès-verbaux** (voir 5.11).
- **Constats** avec photographies ; un constat peut ouvrir une réserve, une tâche ou un risque.
- **Réserves** : gravité (mineure, majeure, bloquante), entreprise, localisation, délai, statut (ouverte,
  levée annoncée, levée) ; levée d'un geste ; liste par entreprise.
- **Réceptions** : avis d'achèvement, vérification commune, participants, documents remis, sûreté ; résultat
  lu selon la SIA 118 (sans défaut ; défauts mineurs : ouvrage reçu avec réserves ; réserve bloquante :
  réception différée) ;
  réception partielle ou finale. La réception ouvre le délai de dénonciation des défauts (deux ans) et la
  prescription (cinq ans), dont l'échéance est suivie.
- **Bons de régie** : lignes de main-d'œuvre, d'engins et de matériaux ; validation contradictoire ; un bon
  validé ou facturé ne se modifie plus.
- **Métrés** : quantités relevées par position et par mois, reconnues ou contestées ; situation mensuelle et
  calcul de l'acompte (cumul, retenue, acomptes antérieurs, taxe).
- **Photographies** réduites à la saisie (1600 px, JPEG) et rangées dans le navigateur ; espace utilisé
  affiché ; comprises dans la sauvegarde.
- Documents Word : journal du mois, constat, liste des réserves, bon de régie, procès-verbal de réception,
  situation.

### 6.5 Autorisations et foncier (`/projets/:id/juridique`)

- Autorisations (approbation des plans, permis, autorisations spéciales) : autorité, référence, dépôt,
  enquête, oppositions, décision, validité.
- Conditions et préavis des services, suivis jusqu'à leur respect ; échéances des soixante prochains jours.
- Parcelles et servitudes : propriétaire, type, statut (en négociation, convention signée, inscrite au
  registre foncier, refus ou expropriation), indemnité, emprise.

### 6.6 Lots et phases SIA

- Le projet se découpe en lots, chacun avec ses codes de frais, son responsable et sa phase SIA 112.
- Synthèse par lot : budget, prévision, avancement.

## 7. Règles de gestion

Les sept premières sont appliquées par le dépôt, quelle que soit l'origine de l'écriture
(`src/donnees/regles.ts`).

| N° | Règle |
|---|---|
| RG-01 | Un projet archivé est figé : seule sa désarchivation reste possible. |
| RG-02 | Une clôture mensuelle et une période financière sont des photos : seul leur commentaire se corrige. |
| RG-03 | Un mandat signé ne se modifie plus : on en crée une nouvelle version. |
| RG-04 | Une journée de chantier verrouillée ne se modifie plus ; seul un administrateur peut la rouvrir, avec un motif, et seul l'état de verrouillage change. |
| RG-05 | Un bon de régie validé ou facturé est contradictoire : seuls son statut et sa facture évoluent. |
| RG-06 | La suppression d'une donnée sensible (projet, budget, contrat, facture, mutation, clôture, période, mandat, décision) exige un motif, conservé au journal. |
| RG-07 | Arrêter une période dont l'atterrissage a varié au-delà du seuil exige un commentaire. |
| RG-08 | Les montants sont en CHF hors taxe ; la taxe s'applique au taux du projet à l'édition des factures et des situations. |
| RG-09 | Un contrat se rattache à une position budgétaire par son code de frais exact. |
| RG-10 | Une mutation budgétaire est équilibrée : ce qui est retiré de certaines positions est égal à ce qui est ajouté à d'autres. |
| RG-11 | Les indicateurs d'un rapport sont figés à sa soumission. |
| RG-12 | Les décisions et les tâches d'une séance n'entrent au registre qu'à l'enregistrement d'une séance tenue. |
| RG-13 | Le résultat d'une réception découle de ses réserves : aucune réserve ouverte, l'ouvrage est reçu ; des réserves ouvertes, il est reçu avec réserves ; une réserve bloquante ouverte, la réception est différée. |
| RG-14 | Les sous-projets se consolident dans leur parent ; un total de groupe ne les compte qu'une fois. |
| RG-15 | Une écriture d'origine « système » (synchronisation, démonstration) n'est pas soumise aux droits ni aux règles ; elle est journalisée avec son origine. |

## 8. Modèle de données

Cinquante-cinq collections, déclarées dans `src/donnees/schema.ts` avec leur module (qui porte le droit),
leur rattachement à un projet, leur caractère sensible (motif exigé à la suppression) ou personnel. La liste
complète est en annexe B.

- **Référentiels** : directions, portefeuilles, programmes, types de projet, personnes, entreprises,
  capacités, configurations.
- **Projet** : projets, lots, notes, parties prenantes, organigramme, affectations, vues enregistrées.
- **Finances** : budget, mutations, offres attendues, ajustements, factures hors commande, clôtures,
  relevés et factures de la source, atterrissages saisis, périodes financières, scénarios.
- **Marchés** : appels d'offres, contrats (avec leurs avenants), factures.
- **Pilotage** : tâches du planning, tâches, risques, estimations de charge.
- **Gouvernance** : mandats, rapports, décisions de passage de phase, appréciations, séances, décisions.
- **Chantier** : journal, constats, réserves, réceptions, bons de régie, métrés.
- **Juridique** : autorisations, droits fonciers.
- **Collaboration et traçabilité** : commentaires, notifications, délégations, demandes de partage,
  circuits de validation, documents, synchronisations, archives.

S'y ajoutent le journal d'audit (ajout seul) et un magasin de fichiers (photographies, archives).

## 9. Architecture technique

**Pile** : React 19, TypeScript strict, Vite 8, Tailwind 4, react-router 7 ; tests vitest ; ESLint ; serveur
Express 5 ; fflate pour les fichiers compressés. Les écritures Word et Excel sont faites par l'application,
sans bibliothèque de bureautique.

```
src/domaine/     règles pures, sans React ni stockage
  lib/, data/      métier construction (finances, SIA 451, chantier, codes de frais), repris de Chantier+
  socle/           droits, mandat, rapports, complétude, séances, périodes, planification, exigences
  ia/              consignes données au modèle
src/donnees/     dépôt, règles d'intégrité, journal, stockage, sauvegarde, archive, notifications,
                 recherche, connecteurs, données de démonstration
src/app/         coquille, registre des modules, système de design, tableau et formulaire communs, hôte
src/modules/     un dossier par module
src/outils/      écriture Word et Excel, téléchargements, empreintes, photographies
serveur/         relais vers l'API du modèle, service de l'application compilée
verification/    tournées dans un navigateur
artefact/        page de la version sans serveur
```

**Données.** Cache en mémoire indexé par collection et par projet ; les écrans ne s'abonnent qu'aux
collections qu'ils lisent. Persistance dans IndexedDB, enregistrement par enregistrement ; stockage en
mémoire pour les tests et en repli. L'interface de stockage est remplaçable : c'est le point de branchement
d'un futur serveur de données.

**Deux hôtes** (`src/app/hote.ts`).

| | Poste | Artefact |
|---|---|---|
| Service | Serveur local, `http://localhost:8787` | Une page et deux fichiers, sans serveur |
| Navigation | Une adresse par écran | En mémoire |
| Assistant | Relais du serveur local, clé sur le poste | Compte Claude du lecteur, avec son accord |
| Fichiers | Téléchargement direct | Proposés par la visionneuse |
| Démonstration | Chargée à la demande | Chargée au premier lancement |

**Serveur local.** Il relaie l'assistant et sert l'application compilée. Avec `PRISM_RESEAU=1`, il sert
aussi l'application aux appareils du même réseau ; les routes `/api/*` restent réservées au poste (403
ailleurs, sauf `/api/sante`).

## 10. Interfaces

| Interface | État | Remarque |
|---|---|---|
| Source des projets et de la comptabilité (Data Platform, Dynamics 365) | Simulée | Une seule interface, remplaçable ; journal des synchronisations |
| SharePoint | Partielle | Navigateur dans le contexte du projet, dès qu'une inscription d'application est renseignée |
| Teams, courriel | Simulés | L'application montre ce qui partirait, sans contenu sensible |
| Signature électronique | Simulée | |
| Annuaire et authentification | Simulés | Sélecteur d'utilisateur |
| Microsoft Planner | Import de fichier | Pas de synchronisation |
| Fichiers SIA 451 et CRBX | Lus | Descriptifs et offres |
| Classeur de suivi financier, export de factures, contacts | Lus | Avec contrôle des totaux |
| Données Chantier+ | Reprises | Depuis le navigateur ou un fichier, sans rien effacer |
| Modèle d'IA | Réelle | Relais local ou compte du lecteur |

## 11. Exigences non fonctionnelles

- **Ergonomie.** Navigation à deux niveaux (groupe, puis projet par familles). Formulaires dans un panneau,
  confirmations dans la page, aides sous les champs, écrans vides explicatifs.
- **Écrans étroits.** Toute l'application s'affiche au téléphone sans défilement horizontal de la page : un
  contenu large défile dans son cadre. Le suivi de chantier y est conçu pour la saisie sur place.
- **Performance.** Affichage immédiat en local ; non mesuré en conditions réelles.
- **Accessibilité.** Clavier, libellés et contrastes soignés ; non auditée.
- **Langue.** Français. Un mécanisme de libellés existe ; l'allemand n'est pas traduit.
- **Thèmes.** Clair et sombre.
- **Sécurité.** Voir 3.3 : démonstrative. La clé de l'assistant ne quitte pas le serveur local.
- **Continuité.** Sauvegarde manuelle ; écran de secours.

## 12. Documents produits

| Document | Format | Depuis |
|---|---|---|
| Mandat de projet | Word, PDF par impression | Mandat et phases |
| Rapport de phase, rapport de clôture | Word | Rapports |
| Procès-verbal de séance | Word | Séances |
| Contrat d'entreprise, de fourniture, de mandat ; avenant | Word | Contrat |
| Procès-verbal de réception ; liste des réserves par entreprise | Word | Suivi de chantier |
| Situation mensuelle et acompte ; bon de régie ; journal du mois ; constat | Word | Suivi de chantier |
| Tout tableau ; couverture des exigences ; journal d'audit | Excel | Tableau |
| Comparatif des offres | CSV | Appel d'offres |
| Sauvegarde ; archive | ZIP, JSON | Administration, Archives |

**Références à la SIA 118.** Les documents de marché et de chantier renvoient aux articles de la norme sans
en reproduire le texte. Les numéros sont ceux de l'édition 2013, réunis dans `src/domaine/lib/sia118.ts`.
Ils ont été posés de mémoire et recoupés avec des sources publiques, pas avec le texte de la norme, et une
révision est entrée en vigueur en 2026. **Ils sont à contrôler par une personne qui a la norme en main avant
tout usage réel.** Ces documents ne remplacent pas les formulaires de la SIA.

## 13. Démonstration

« Charger la démonstration » installe onze projets fictifs, remplis sur tous leurs écrans et arrêtés chacun
à un stade différent, plus un douzième dossier clos et archivé (voir `README.md` pour la liste). Elle est
construite à travers le dépôt, avec les mêmes fonctions que les écrans, et ses dates sont relatives au jour
du chargement. Un test en vérifie le contenu et la cohérence.

Les six directions sont celles du groupe. Les projets, les personnes, les entreprises et les montants sont
inventés. « Schiffenen–Morat » reprend le nom d'un projet public ; son contenu est fictif.

## 14. Qualité et vérification

- À chaque envoi, l'intégration continue exécute le typage, les règles de code, les tests et la compilation.
- Tests : règles du domaine, dépôt (droits, règles, journal, annulation), stockage, écrans clés, parité du
  moteur financier avec Chantier+, contenu de la démonstration.
- Tournée dans un navigateur (`verification/tournee.cjs`) : tous les écrans de tous les projets, au bureau
  et au téléphone, sans erreur, sans écran vide, sans rien qui dépasse en largeur ; saisie de chantier depuis
  un autre appareil du réseau.
- Version artefact (`verification/artefact.cjs`) : navigation, écrans, export, impression, assistant, avec
  une visionneuse simulée. La vraie visionneuse ne se vérifie que dans claude.ai.
- Un changement est terminé quand ces contrôles passent, que `pret-a-lancer/` est recompilé et que la
  documentation qui le décrit est à jour.

## 15. Ce qui n'est pas fait

Sur les 181 exigences du groupe : 120 réalisées, 32 partielles, 8 simulées, 21 hors preuve de concept. Sur
les 17 fonctions de la verticale construction : 14 réalisées, 2 partielles, 1 non traitée. Le détail est en
annexe A. En résumé :

- **Sans infrastructure du groupe, rien de ceci n'existe** : authentification, droits vérifiés côté serveur,
  chiffrement, base commune à plusieurs personnes, sauvegardes automatiques, supervision, environnements
  séparés, déploiement signé, test d'intrusion, conformité à la protection des données.
- **Simulé** : source des projets et de la comptabilité, Teams et courriel, signature électronique.
- **Partiel** : partage de vues entre personnes ; modification de masse ; modèles de rapport et libellés
  paramétrables ; statuts et modèles de documents administrables ; champs obligatoires par phase à l'écran ;
  consolidation par compte analytique ; notifications par rôle et par fréquence ; arborescence documentaire
  paramétrable ; test périodique automatique des archives ; migrations réversibles.
- **Non traité** : prévisualisation des documents ; synchronisation Planner ; recherche sémantique ;
  allemand ; accès invité externe ; saisie de chantier hors réseau ; géolocalisation ; signature des
  procès-verbaux ; photographies dans les documents Word.
- **À contrôler** : les renvois à la SIA 118 ; l'accessibilité ; les performances en conditions réelles.

## 16. Suite proposée

*Proposition, à arbitrer. L'ordre vient d'une seule question : qu'est-ce qui empêche aujourd'hui de mettre de
vraies données dans l'application ?*

| Lot | Contenu | Pourquoi dans cet ordre |
|---|---|---|
| A — Service réel | Serveur de données derrière l'interface de stockage ; authentification par l'annuaire ; droits vérifiés côté serveur ; sauvegardes | Tant que ce lot n'est pas fait, l'application ne peut pas recevoir de données réelles ni servir à plusieurs |
| B — Conformité | Contrôle des renvois à la SIA 118 sur l'édition applicable ; protection des données ; accessibilité auditée | Peu coûteux, et bloquant pour tout document sorti de l'application |
| C — Raccordements | Source des projets et de la comptabilité ; SharePoint ; Teams et courriel ; Planner ; signature | Chaque connecteur remplace une simulation existante, sans toucher aux écrans |
| D — Compléments du socle | Partage de vues, modification de masse, modèles et libellés administrables, compte analytique, allemand | Demandes du cahier des charges du groupe restées partielles |
| E — Chantier | Saisie hors réseau avec synchronisation, photographies dans les documents, géolocalisation, signature des procès-verbaux | Dépend du lot A pour le partage entre le téléphone et le poste |

## 17. Règles de travail sur le dépôt

Elles sont dans `CLAUDE.md`, à la racine du dépôt : architecture à respecter, conventions, contrôles avant
envoi, contraintes permanentes (aucune donnée réelle, limites dites, pas de pull request sans demande).

## 18. Glossaire

| Terme | Sens |
|---|---|
| Atterrissage | Coût final probable du projet |
| CAN | Catalogue des articles normalisés, qui structure les descriptifs |
| CFC | Code des frais de construction, qui structure le budget |
| ComInv | Comité d'investissement du groupe |
| CRBX, SIA 451 | Formats d'échange des descriptifs et des offres |
| Dépôt | Composant par lequel passe toute écriture de données |
| Mutation | Transfert de budget entre positions |
| PMO | Bureau de gestion du portefeuille de projets |
| Position | Ligne du budget d'un projet de construction |
| Régie | Travaux payés au temps passé et aux fournitures, sur bon contradictoire |
| Réserve | Défaut constaté à lever par l'entreprise dans un délai |
| SIA 112 | Modèle des phases d'un projet de construction |
| SIA 118 | Conditions générales pour l'exécution des travaux de construction |
| Situation | Décompte mensuel des prestations exécutées, base de l'acompte |

---

## Annexe A — Couverture des exigences du groupe

Tirée de `src/domaine/socle/exigences.ts`, que l'application affiche dans *Administration → Couverture PRISM*. Les intitulés sont reformulés. États : **Réalisé** (la fonction existe et s'utilise), **Partiel** (une partie seulement, voir la remarque), **Simulé** (interface en place sur une source ou un canal factice), **Hors preuve de concept** (demande une infrastructure du groupe).

### PIL — Pilotage et tableaux de bord

| Code | Exigence | État | Remarque |
|---|---|---|---|
| PIL-01 | Projets en liste et en tuiles, filtres, vues enregistrées | Réalisé | Portefeuille |
| PIL-02 | Ajouter un projet à partir de son numéro | Simulé | Portefeuille → Ajouter un projet ; la source de projets est simulée |
| PIL-03 | Reprise automatique du projet et de ses sous-projets depuis la source | Simulé | Connecteur « Data Platform » simulé, remplaçable |
| PIL-04 | Budget, réalisé, engagé, atterrissage, avancement, risques, jalons, statut | Réalisé | Portefeuille et synthèse du projet |
| PIL-05 | Regroupements par responsable, direction, portefeuille, programme, statut, année, type | Réalisé | Portefeuille → regroupement |
| PIL-06 | Alertes, validations, actions en retard, données manquantes | Réalisé | Mon travail ; points d'attention du projet |
| PIL-07 | Vues personnelles et partage contrôlé de vues | Partiel | Vues personnelles enregistrées ; le partage entre utilisateurs reste à faire |
| PIL-08 | Export Excel et PDF dans le respect des droits | Réalisé | Excel sur chaque tableau, PDF par impression ; chaque export est journalisé |
| PIL-09 | Page de garde Finance | Réalisé | Pilotage groupe → Finance |
| PIL-10 | Vue PMO | Réalisé | Pilotage groupe → PMO |
| PIL-11 | Vue Directions et direction générale | Réalisé | Pilotage groupe → Direction |
| PIL-12 | Vue Conseil d'administration sur un ensemble de projets marqués | Réalisé | Pilotage groupe → Conseil d'administration |

### PRJ — Fiche projet

| Code | Exigence | État | Remarque |
|---|---|---|---|
| PRJ-01 | Fiche projet selon un modèle paramétrable, avec un minimum fixe | Réalisé | Types de projet : modules, phases, champs obligatoires, champs propres |
| PRJ-02 | Informations générales, responsable, direction, portefeuille, programme | Réalisé | Fiche du projet |
| PRJ-03 | Projets, sous-projets et relations parent-enfant | Réalisé | Sous-projets consolidés sans double compte |
| PRJ-04 | Origine de chaque champ : source, calcul ou saisie | Réalisé | Pastilles d'origine sur la fiche et les indicateurs |
| PRJ-05 | Saisie manuelle quand la donnée n'est pas synchronisée | Réalisé | Correction locale d'un champ maître, avec motif, signalée à corriger à la source |
| PRJ-06 | Statut, phase, priorité, classification, dates, jalons | Réalisé | Fiche du projet ; Planification → Jalons |
| PRJ-07 | Notes du responsable, du PMO et de la Finance / ComInv à visibilité distincte | Réalisé | Synthèse → Notes de suivi par canal |
| PRJ-08 | Données propres au type de projet, en sections configurables | Réalisé | Champs propres au type |
| PRJ-09 | Dupliquer la structure d'un projet ou partir d'un modèle | Réalisé | Ajouter un projet → reprendre la structure d'un projet existant |
| PRJ-10 | Synthèse en une page, lisible et imprimable | Réalisé | Synthèse du projet |

### FIN — Finances

| Code | Exigence | État | Remarque |
|---|---|---|---|
| FIN-01 | Budget initial, approuvé, réalisé, atterrissage | Réalisé | Finances du projet |
| FIN-02 | Synchronisation du budget et des coûts réels | Simulé | Source simulée ; journal des synchronisations |
| FIN-03 | Historique des budgets, révisions et atterrissages | Réalisé | Périodes financières, saisies d'atterrissage, journal |
| FIN-04 | Atterrissage saisi et commenté quand la source n'en tient pas | Réalisé | Finances → Atterrissage |
| FIN-05 | Variations entre périodes, commentaire exigé au-delà d'un seuil | Réalisé | Règle appliquée par le dépôt ; seuil dans la configuration |
| FIN-06 | Suivi des factures : statut, montant, fournisseur, commande, échéances | Réalisé | Factures du système comptable ; factures des contrats (construction) |
| FIN-07 | Rapprochement des factures avec le budget et le système comptable | Simulé | Rapprochement calcul / source, sur des valeurs simulées |
| FIN-08 | Détection des incohérences, doublons et dépassements | Réalisé | Administration → Qualité des données |
| FIN-09 | Consolidation par projet, programme, portefeuille, direction, année, compte analytique | Partiel | Tous les axes sauf le compte analytique |
| FIN-10 | Page de reporting financier configurable par projet | Partiel | Rapport mensuel et périodes ; la mise en page n'est pas configurable |
| FIN-11 | Informations et conditions financières du ComInv | Réalisé | Registre des décisions : montant, conditions, suivi |
| FIN-12 | Scénarios d'atterrissage et analyse pluriannuelle | Réalisé | Finances → Scénarios ; budget et réalisé par année |

### PAR — Parties prenantes et accès

| Code | Exigence | État | Remarque |
|---|---|---|---|
| PAR-01 | Organisation du projet et organigramme | Réalisé | Organisation |
| PAR-02 | Parties prenantes internes et externes | Réalisé | Organisation → Parties prenantes |
| PAR-03 | Entreprises et fournisseurs | Réalisé | Entreprises |
| PAR-04 | Fiches de contact | Réalisé | Entreprises → contacts ; annuaire du projet |
| PAR-05 | Rôle et responsabilités de chaque partie prenante | Réalisé | Parties prenantes |
| PAR-06 | Droits par projet, page, module et type de donnée | Réalisé | Gestion des accès ; contrôlés à chaque écriture, dans le navigateur |
| PAR-07 | Partage d'un projet avec un utilisateur interne, selon un circuit contrôlé | Réalisé | Demande d'accès, décidée par le responsable du projet |
| PAR-08 | Accès invité externe | Hors preuve de concept | Demande une validation sécurité et juridique, et une authentification réelle |
| PAR-09 | Historique des modifications d'organisation et d'accès | Réalisé | Journal d'audit |

### RIS — Risques

| Code | Exigence | État | Remarque |
|---|---|---|---|
| RIS-01 | Risque ou opportunité : catégorie, cause, événement, conséquence | Réalisé | Risques → Analyse |
| RIS-02 | Probabilité et impacts financier, délai, qualité, sécurité, réputation | Réalisé | Risques |
| RIS-03 | Criticité brute et résiduelle selon une matrice paramétrable | Réalisé | Seuils dans la configuration |
| RIS-04 | Propriétaire, stratégie et mesures | Réalisé | Risques |
| RIS-05 | Responsable, échéance, coût et état des mesures | Réalisé | Risques → Mesures |
| RIS-06 | Matrice des risques et risques majeurs dans la fiche projet | Réalisé | Risques ; synthèse du projet |
| RIS-07 | Historique des revues et de la criticité | Réalisé | Risques → Revues |
| RIS-08 | Alerte sur les risques non revus et les mesures en retard | Réalisé | Risques ; Qualité des données ; vue PMO |
| RIS-09 | Consolidation des risques par programme, portefeuille et groupe | Réalisé | Pilotage groupe → Risques |
| RIS-10 | Lien entre l'exposition financière et le scénario d'atterrissage | Réalisé | Hypothèses de scénario liées à un risque |

### MAN — Mandat de projet

| Code | Exigence | État | Remarque |
|---|---|---|---|
| MAN-01 | Formulaire de mandat conforme au modèle du groupe | Réalisé | Mandat et phases |
| MAN-02 | Préremplissage depuis la fiche projet | Réalisé | Parties, budget, risques, portefeuille |
| MAN-03 | Objectifs, périmètre, livrables, budget, planning, risques, ressources | Réalisé | Toutes les rubriques du modèle |
| MAN-04 | Blocs de signature et rôles signataires | Réalisé | Commanditaire, client, chef de projet ; signature simulée |
| MAN-05 | Version imprimable PDF et Word | Réalisé | Export Word ; PDF par impression |
| MAN-06 | Conservation des versions soumises, signées et remplacées | Réalisé | Versions ; mandat signé figé par une empreinte |
| MAN-07 | Décisions de passage de phase, conditions et réserves | Réalisé | Mandat et phases → Phases |
| MAN-08 | Notification et relance des signataires | Simulé | Notifications dans l'application ; Teams et courriel simulés |

### RAP — Rapports et complétude

| Code | Exigence | État | Remarque |
|---|---|---|---|
| RAP-01 | Rapport de phase à partir d'un modèle paramétrable | Partiel | Trame de rubriques fixe, non paramétrable |
| RAP-02 | Rapport de clôture | Réalisé | Rapports |
| RAP-03 | Rédaction dans l'application ou dépôt d'un document existant | Réalisé | Rapports |
| RAP-04 | Indicateurs du projet extraits automatiquement | Réalisé | Rubriques préremplies ; indicateurs figés à la soumission |
| RAP-05 | Revue et validation des rapports | Réalisé | Brouillon → en revue → validé ou refusé |
| RAP-06 | Versions et décision associée | Réalisé | Rapports |
| RAP-07 | Indice de complétude sur des critères transparents et paramétrables | Réalisé | Critères et poids dans la configuration ; chaque critère est expliqué |
| RAP-08 | Complétude documentaire, qualité des données, performance et objectifs distingués | Réalisé | Deux axes de complétude ; santé financière et appréciation à part |
| RAP-09 | Appréciation qualitative motivée d'un responsable autorisé | Réalisé | Rapports → Appréciation |
| RAP-10 | Pas d'usage automatique de l'indice comme évaluation individuelle | Réalisé | L'indice porte sur le projet ; l'appréciation est saisie, jamais calculée |

### PLA — Planification et ressources

| Code | Exigence | État | Remarque |
|---|---|---|---|
| PLA-01 | Jalons, dates prévues et réelles, dépendances, responsables | Réalisé | Planification → Planning et Jalons |
| PLA-02 | Chronologie et signalement des retards | Réalisé | Planning ; synthèse ; Mon travail |
| PLA-03 | Microsoft Planner en capsule ou en lien | Partiel | Import d'un export Planner et lien vers le plan |
| PLA-04 | Synchronisation des statuts de tâches avec Planner | Hors preuve de concept | Demande un accès à Microsoft Graph |
| PLA-05 | Jours-hommes par projet, phase, direction et compétence | Réalisé | Planification → Charge |
| PLA-06 | Demande de capacité consolidée | Réalisé | Ressources → Capacité des directions |
| PLA-07 | Demande comparée au potentiel disponible | Réalisé | Capacité saisie par direction et par année |
| PLA-08 | Surcharges et conflits affichés, sans affectation automatique | Réalisé | Taux de charge ; aucune affectation n'est déduite |
| PLA-09 | Import et export d'un planning | Partiel | Import Planner ; export Excel des jalons |

### DOC — Documents

| Code | Exigence | État | Remarque |
|---|---|---|---|
| DOC-01 | SharePoint dans le contexte du projet | Partiel | Navigateur SharePoint, dès qu'une inscription d'application est renseignée |
| DOC-02 | Création ou association automatique de l'espace documentaire | Hors preuve de concept | Demande des droits d'administration SharePoint |
| DOC-03 | Arborescence et métadonnées paramétrables | Partiel | Catégories fixes ; métadonnées libres par document |
| DOC-04 | Accès au document et à sa version courante depuis un objet | Réalisé | Registre des documents ; liens depuis les validations et les rapports |
| DOC-05 | Liens vers mandats, rapports, décisions et pièces financières | Partiel | Liens saisis ; pas de classement automatique |
| DOC-06 | Respect des versions, droits et rétention de SharePoint | Réalisé | PRISM ne copie aucun document : il garde leurs liens |
| DOC-07 | Métadonnées indexées dans la recherche globale | Réalisé | Recherche → Documents |
| DOC-08 | Prévisualisation sans téléchargement | Hors preuve de concept | Non traité |

### COM — ComInv et décisions

| Code | Exigence | État | Remarque |
|---|---|---|---|
| COM-01 | Page ComInv par projet | Réalisé | Projet → Décisions |
| COM-02 | Ordre du jour à partir des projets candidats | Réalisé | Séance → projets candidats |
| COM-03 | Notes de séance reliées aux projets | Réalisé | Points de séance par projet |
| COM-04 | Décision, date, organe, montant, conditions, responsables, échéances | Réalisé | Registre des décisions |
| COM-05 | Notes de travail distinguées des décisions approuvées | Réalisé | Statut « note de travail » |
| COM-06 | Relevé de décisions imprimable | Réalisé | Procès-verbal Word |
| COM-07 | Suivi des conditions et des actions décidées | Réalisé | Conditions à lever ; tâches créées depuis la séance |
| COM-08 | Accès restreint aux notes et décisions sensibles | Réalisé | Diffusion restreinte, respectée dans la recherche |

### COL — Collaboration

| Code | Exigence | État | Remarque |
|---|---|---|---|
| COL-01 | Commentaires sur un projet ou un objet | Réalisé | Projet, risque, contrat, rapport, mandat |
| COL-02 | Auteur, date et modifications d'un commentaire | Réalisé | Versions précédentes conservées |
| COL-03 | Mentions et notification de l'action attendue | Réalisé | @Prénom Nom |
| COL-04 | Notifications configurables par événement, rôle et fréquence | Partiel | Par événement et par canal ; ni par rôle ni par fréquence |
| COL-05 | Notifications Teams et courriel sans donnée sensible | Simulé | Canaux simulés : on voit ce qui partirait, sans contenu |
| COL-06 | Validations séquentielles ou parallèles | Réalisé | Validations |
| COL-07 | Délégations en cas d'absence | Réalisé | Cloche → Réglages |
| COL-08 | Validations et actions en attente de chacun | Réalisé | Mon travail |

### REC — Recherche

| Code | Exigence | État | Remarque |
|---|---|---|---|
| REC-01 | Recherche sur projets, documents, risques, décisions, notes, contacts | Réalisé | Ctrl + K |
| REC-02 | Filtres par type, responsable, direction, programme, période, statut | Réalisé | Recherche → Filtres |
| REC-03 | Droits respectés dans les résultats, extraits et suggestions | Réalisé | L'index ne contient que ce que l'utilisateur peut voir |
| REC-04 | Origine, contexte et date du résultat | Réalisé | Type, projet, statut et date |
| REC-05 | Recherches enregistrées | Réalisé | Recherche |
| REC-06 | Recherche sémantique | Hors preuve de concept | Recherche par mots ; l'assistant IA répond sur le projet ouvert |

### ARC — Archivage

| Code | Exigence | État | Remarque |
|---|---|---|---|
| ARC-01 | Archive dans un format texte ouvert et documenté | Réalisé | JSON, décrit dans le fichier |
| ARC-02 | Identifiants, relations, historique, métadonnées et manifeste | Réalisé | Archives |
| ARC-03 | Empreinte et journal de l'archivage | Réalisé | SHA-256 ; opération journalisée |
| ARC-04 | Documents conservés selon SharePoint, sans duplication | Réalisé | L'archive garde les liens |
| ARC-05 | Lecteur intégré en lecture seule | Réalisé | Archives → Consulter |
| ARC-06 | Recherche dans les archives selon les droits | Réalisé | Archives |
| ARC-07 | Test périodique de la restaurabilité | Partiel | Contrôle à la demande, daté au registre ; pas de planification automatique |
| ARC-08 | Durées de conservation et règles de suppression | Réalisé | Élimination possible seulement après la durée fixée |

### ADM — Administration

| Code | Exigence | État | Remarque |
|---|---|---|---|
| ADM-01 | Droits par rôle, page, module, projet, direction, confidentialité | Réalisé | Gestion des accès |
| ADM-02 | Créer ou désactiver des pages | Partiel | Modules activés ou non par type de projet |
| ADM-03 | Libellés, sections, ordre des champs, règles de visibilité | Partiel | Champs propres au type ; les libellés ne sont pas administrables |
| ADM-04 | Types de projet, portefeuilles, programmes, statuts, matrices, modèles | Partiel | Tout sauf les statuts et les modèles de documents |
| ADM-05 | Champs obligatoires selon le type et la phase | Partiel | Par type ; le réglage par phase existe dans le modèle, pas à l'écran |
| ADM-06 | Circuits de validation et seuils de compétence | Réalisé | Configuration → Circuits |
| ADM-07 | Prévisualiser et tester avant publication | Partiel | Effet du brouillon mesuré sur les projets ; pas d'environnement de test |
| ADM-08 | Configurations versionnées et retour arrière | Réalisé | Configuration → Versions |
| ADM-09 | Traçabilité des actions d'administration | Réalisé | Journal d'audit |
| ADM-10 | Configuration déléguée aux administrateurs fonctionnels | Réalisé | Profil PMO |

### DEV — Développement et livraison

| Code | Exigence | État | Remarque |
|---|---|---|---|
| DEV-01 | Code source dans un dépôt du groupe | Partiel | Dépôt Git avec historique ; pas encore celui du groupe |
| DEV-02 | Comparaison d'une version candidate et journal des changements | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| DEV-03 | Tests et contrôles automatiques | Partiel | Typage, règles de code, tests et construction à chaque envoi ; pas de contrôle de sécurité |
| DEV-04 | Déploiement de paquets signés | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| DEV-05 | Environnements séparés | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| DEV-06 | Migrations de données versionnées et réversibles | Partiel | Reprise des données Chantier+ ; migrations non réversibles |
| DEV-07 | Retour arrière documenté | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| DEV-08 | Catalogue des versions et notes de publication | Partiel | Notes de version dans l'administration |
| DEV-09 | Aucun script utilisateur en production | Réalisé | L'application n'exécute aucun script importé |

### INT — Interfaces

| Code | Exigence | État | Remarque |
|---|---|---|---|
| INT-01 | Interfaces documentées | Partiel | Administration → Connecteurs |
| INT-02 | API ou flux gouvernés | Simulé | Une seule interface vers la source, sans accès direct |
| INT-03 | Mode dégradé pendant une indisponibilité | Réalisé | L'application fonctionne sans la source |
| INT-04 | Fraîcheur des données synchronisées | Réalisé | Affichée sur chaque projet |
| INT-05 | Volumes, durées, erreurs et reprises | Réalisé | Journal des synchronisations |
| INT-06 | Relance idempotente | Réalisé | Synchroniser deux fois ne change rien |
| INT-07 | Correspondance des identifiants | Réalisé | Numéro du projet dans la source |
| INT-08 | Connecteurs isolés | Réalisé | Interface « source de projets » remplaçable |

### SEC — Sécurité

| Code | Exigence | État | Remarque |
|---|---|---|---|
| SEC-01 | Authentification Entra ID et MFA | Simulé | L'utilisateur se choisit dans la barre du haut |
| SEC-02 | Autorisations vérifiées côté serveur | Hors preuve de concept | Pas de serveur de données : les droits sont vérifiés dans le navigateur |
| SEC-03 | Moindre privilège | Partiel | Profils et périmètres appliqués, sans valeur de sécurité tant que les données sont locales |
| SEC-04 | Chiffrement en transit et au repos | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| SEC-05 | Journal des accès, exports, modifications, décisions, administration | Partiel | Tout sauf les simples consultations |
| SEC-06 | Secrets dans un coffre-fort | Partiel | La clé de l'assistant IA reste sur le serveur local |
| SEC-07 | Classification des données et conservation | Partiel | Niveau de confidentialité des projets ; conservation des archives |
| SEC-08 | Protection des données (LPD) | Hors preuve de concept | À instruire avec le groupe |
| SEC-09 | Revue d'architecture, analyse de risques, test d'intrusion | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| SEC-10 | Exports sensibles marqués et tracés | Partiel | Tracés au journal ; pas de marquage |

### EXP — Exploitation

| Code | Exigence | État | Remarque |
|---|---|---|---|
| EXP-01 | Fiche projet en moins de deux secondes | Partiel | Affichage immédiat en local ; non mesuré en conditions réelles |
| EXP-02 | Disponibilité cible et fenêtres de maintenance | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-03 | Volumétrie validée | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-04 | Sauvegarde et restauration à un instant donné | Partiel | Sauvegarde et restauration manuelles de toute la base |
| EXP-05 | RPO et RTO | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-06 | Supervision | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-07 | Journaux corrélés et procédure de diagnostic | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-08 | Support et niveaux de service | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |
| EXP-09 | Test annuel de continuité et de restauration | Hors preuve de concept | Demande l'infrastructure du groupe (hébergement, exploitation, chaîne de livraison) |

### ERG — Ergonomie

| Code | Exigence | État | Remarque |
|---|---|---|---|
| ERG-01 | État d'un projet en une page | Réalisé | Synthèse du projet |
| ERG-02 | Écrans adaptés au rôle | Réalisé | Navigation et vues selon le profil et le type de projet |
| ERG-03 | Saisie rapide, copier-coller, modifications de masse | Partiel | Saisie en ligne et collage depuis Excel ; pas de modification de masse |
| ERG-04 | Interface utilisable sur ordinateur, tablette et téléphone | Partiel | Toute l'application s'affiche au téléphone ; le suivi de chantier y est pensé pour la saisie sur place ; les grands tableaux restent faits pour l'ordinateur |
| ERG-05 | Accessibilité (WCAG 2.1 AA) | Partiel | Clavier, libellés, contrastes ; non audité |
| ERG-06 | Exports PDF, Word et Excel soignés | Réalisé | Mandat, rapports, procès-verbaux, tableaux |
| ERG-07 | Aide contextuelle et exemples | Partiel | Aides sous les champs et écrans vides explicatifs |
| ERG-08 | Français et allemand, libellés administrables | Hors preuve de concept | Français seulement |
| ERG-09 | Confirmations et conséquences avant les actions sensibles | Réalisé | Confirmation dans la page, motif exigé, annulation |

### AUD — Audit et qualité des données

| Code | Exigence | État | Remarque |
|---|---|---|---|
| AUD-01 | Historique des changements | Réalisé | Journal d'audit |
| AUD-02 | Qui a modifié quoi, quand, depuis quelle source | Réalisé | Auteur, date, origine |
| AUD-03 | Ancienne et nouvelle valeur | Réalisé | Détail de chaque entrée |
| AUD-04 | Motif exigé pour les modifications sensibles | Réalisé | Suppressions financières, corrections locales, désarchivage |
| AUD-05 | Contrôles de complétude, cohérence, unicité et fraîcheur | Réalisé | Qualité des données |
| AUD-06 | Tableau de qualité par domaine et par propriétaire | Réalisé | Qualité des données |
| AUD-07 | Export d'audit selon les droits | Réalisé | Journal → Excel |
| AUD-08 | Correction à la source plutôt que dans PRISM | Réalisé | Corrections locales signalées « à corriger dans le système source » |

### Verticale construction

| Fonction | État | Remarque |
|---|---|---|
| Finances par position : budget, mutations, engagements, factures, prévisions | Réalisé | Finances du projet ; calcul identique à celui de Chantier+, vérifié par un test de parité |
| Clôtures mensuelles et rapport mensuel | Réalisé | Finances → Clôtures ; la clôture est une photo figée |
| Reprise du classeur de suivi financier et des exports de factures | Réalisé | Par fichier, avec contrôle des totaux avant import |
| Appels d'offres : descriptif, fichiers CRBX (SIA 451), comparatif, évaluation | Réalisé | Appels d'offres ; les soumissions restent établies dans le logiciel de devis |
| Contrats, avenants, factures, retenues de garantie | Réalisé | Contrats et factures |
| Documents de contrat structurés selon la SIA 118 : contrat, avenant, procès-verbal de réception, situation et acompte, bon de régie | Réalisé | Word, depuis le contrat et le suivi de chantier ; les renvois d'articles sont ceux de l'édition 2013, réunis dans un seul fichier, et restent à contrôler avec l'édition applicable au contrat |
| Planning, phases SIA, lots | Réalisé | Planification |
| Autorisations, servitudes et emprises | Réalisé | Autorisations et foncier |
| Journal de chantier | Réalisé | Suivi de chantier → Journal ; verrouillage après une semaine |
| Séances de chantier et procès-verbaux | Réalisé | Suivi de chantier → Séances et PV ; points repris de séance en séance, export Word |
| Constats avec photographies | Réalisé | Suivi de chantier → Constats ; suites en réserve, tâche ou risque |
| Réserves, réceptions et garanties | Réalisé | Suivi de chantier → Réserves et réceptions ; délais SIA 118 proposés |
| Bons de régie | Réalisé | Suivi de chantier → Régies ; validation contradictoire |
| Métrés contradictoires et situation mensuelle | Réalisé | Suivi de chantier → Métrés ; positions et prix de l'offre retenue |
| Saisie sur place, au téléphone | Partiel | Constat, réserve et journal en quelques gestes, avec l'appareil photo ; pas de saisie hors réseau, et les données restent sur l'appareil qui les a saisies |
| Photographies | Partiel | Réduites et rangées dans le navigateur, comprises dans la sauvegarde ; pas de stockage partagé ni d'insertion dans les documents Word |
| Repérage sur plan et signature sur l'écran | Hors preuve de concept | Non traité : localisation en texte, documents Word à signer |

## Annexe B — Collections de données

Tirée de `src/donnees/schema.ts`. *Projet* : l'enregistrement appartient à un projet. *Sensible* : sa suppression exige un motif. *Personnelle* : elle appartient à une personne.

| Collection | Contenu | Module qui porte le droit | Projet | Sensible | Personnelle |
|---|---|---|---|---|---|
| `projets` | Projet | Portefeuille et fiche projet |  | oui |  |
| `lots` | Lot | Portefeuille et fiche projet | oui |  |  |
| `budget` | Position budgétaire | Finances | oui | oui |  |
| `entreprises` | Entreprise | Entreprises |  |  |  |
| `appelsOffres` | Appel d'offres | Appels d'offres | oui |  |  |
| `contrats` | Contrat | Contrats et factures | oui | oui |  |
| `factures` | Facture | Contrats et factures | oui | oui |  |
| `taches` | Tâche du planning | Planification | oui |  |  |
| `documents` | Document | Documents | oui |  |  |
| `personnes` | Personne | Gestion des accès |  |  |  |
| `affectations` | Affectation | Ressources | oui |  |  |
| `organigramme` | Fonction de l'organigramme | Organisation | oui |  |  |
| `validations` | Circuit de validation | Validations | oui |  |  |
| `risques` | Risque | Risques et opportunités | oui |  |  |
| `actions` | Tâche | Tâches | oui |  |  |
| `autorisations` | Autorisation | Autorisations et foncier | oui |  |  |
| `servitudes` | Droit foncier | Autorisations et foncier | oui |  |  |
| `mutations` | Mutation budgétaire | Finances | oui | oui |  |
| `offres` | Offre attendue | Finances | oui |  |  |
| `ajustements` | Estimation prévisionnelle | Finances | oui |  |  |
| `facturesHorsCommande` | Facture hors commande | Finances | oui |  |  |
| `clotures` | Clôture mensuelle | Finances | oui | oui |  |
| `directions` | Direction | Administration |  |  |  |
| `portefeuilles` | Portefeuille | Administration |  |  |  |
| `programmes` | Programme | Administration |  |  |  |
| `typesProjet` | Type de projet | Administration |  |  |  |
| `notes` | Note de projet | Portefeuille et fiche projet | oui |  |  |
| `partiesPrenantes` | Partie prenante | Organisation | oui |  |  |
| `relevesSource` | Relevé du système source | Finances | oui |  |  |
| `atterrissagesSaisis` | Atterrissage saisi | Finances | oui |  |  |
| `periodesFinancieres` | Période financière | Finances | oui | oui |  |
| `scenarios` | Scénario d'atterrissage | Finances | oui |  |  |
| `facturesSource` | Facture du système source | Finances | oui |  |  |
| `mandats` | Mandat de projet | Mandat de projet | oui | oui |  |
| `rapports` | Rapport | Rapports | oui |  |  |
| `decisionsPhase` | Décision de passage de phase | Mandat de projet | oui |  |  |
| `appreciations` | Appréciation | Rapports | oui |  |  |
| `seances` | Séance | ComInv et décisions |  |  |  |
| `decisions` | Décision | ComInv et décisions | oui | oui |  |
| `estimationsCharge` | Estimation de charge | Ressources | oui |  |  |
| `capacites` | Capacité | Ressources |  |  |  |
| `commentaires` | Commentaire | Portefeuille et fiche projet |  |  | oui |
| `notifications` | Notification | Portefeuille et fiche projet |  |  | oui |
| `delegations` | Délégation | Validations |  |  | oui |
| `demandesPartage` | Demande de partage | Portefeuille et fiche projet | oui |  | oui |
| `vues` | Vue enregistrée | Portefeuille et fiche projet |  |  | oui |
| `executionsSynchro` | Synchronisation | Administration |  |  |  |
| `archives` | Archive | Archives |  |  |  |
| `configurations` | Configuration | Administration |  |  |  |
| `reserves` | Réserve | Suivi de chantier | oui |  |  |
| `receptions` | Réception | Suivi de chantier | oui |  |  |
| `journalChantier` | Journal de chantier | Suivi de chantier | oui |  |  |
| `regies` | Bon de régie | Suivi de chantier | oui |  |  |
| `constats` | Constat | Suivi de chantier | oui |  |  |
| `metres` | Métré | Suivi de chantier | oui |  |  |
