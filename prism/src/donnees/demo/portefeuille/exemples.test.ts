// Outil, pas un contrôle : écrit en Word tous les documents que produit l'application pour les projets de la
// démonstration (mandats, procès-verbaux, contrats, avenants, réceptions, situations, régies, journaux, constats).
// Il ne s'exécute que si un dossier de sortie est donné :
//   SORTIE_EXEMPLES=../exemples npx vitest run src/donnees/demo/portefeuille/exemples
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { periodesMetrees, situation } from "@/domaine/lib/chantier";
import { moisDe } from "@/domaine/lib/format";
import { mandatEnVigueur } from "@/domaine/socle/mandat";
import { chargerPortefeuille } from "@/donnees/demo/portefeuille";
import { Depot } from "@/donnees/depot";
import { REGLES, autoriser } from "@/donnees/regles";
import { StockageMemoire } from "@/donnees/stockage";
import { blocsConstat, blocsJournal, blocsReception, blocsRegie, blocsReserves, blocsSituation } from "@/modules/chantier/exportChantier";
import { blocsAvenant, blocsContrat } from "@/modules/contrats/exportContrat";
import { blocsMandat } from "@/modules/mandat/exportMandat";
import { blocsSeance } from "@/modules/seances/exportSeance";
import { creerDocx, type Bloc } from "@/outils/docx";

const SORTIE = process.env.SORTIE_EXEMPLES ?? "";
const JOUR = "2026-11-11";
const propre = (s: string) => s.replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim();
const COURT: Record<string, string> = {
  "DEN-2024-0210": "Barrage de Valmont", "DEN-2025-0045": "Schiffenen–Morat (études)", "DEN-2025-0127": "Réseau CAD des Vergers", "DEN-2026-0088": "Centrale de chauffe des Vergers",
  "DDE-2025-0061": "Ligne 60 kV souterraine", "DDE-2023-0034": "Poste 125-20 kV de Praz-Riond", "DSE-2025-0073": "Hôpital des Trois-Sapins", "DSE-2026-0105": "Contracting des Tilleuls",
  "DFI-2025-0140": "Système de facturation", "DFI-2025-0018": "Factures fournisseurs (projet archivé)", "DGC-2026-0031": "Rapport de durabilité", "DG-2026-0002": "Stratégie 2035",
};

it.skipIf(!SORTIE)("écrit les documents d'exemple dans le dossier demandé", async () => {
  const depot = new Depot(new StockageMemoire(), { autoriser, regles: REGLES });
  await depot.ouvrir();
  await chargerPortefeuille(depot, { jour: JOUR });
  let n = 0;
  const ecrire = (dossier: string, nom: string, blocs: Bloc[], pied?: string) => { mkdirSync(`${SORTIE}/${dossier}`, { recursive: true }); writeFileSync(`${SORTIE}/${dossier}/${propre(nom).slice(0, 110)}.docx`, creerDocx(blocs, { pied })); n++; };
  const nomPersonne = (id?: string) => depot.parId("personnes", id ?? "")?.nom;
  const fonctionPersonne = (id?: string) => depot.parId("personnes", id ?? "")?.fonction;
  const nomEntreprise = (id?: string) => depot.parId("entreprises", id ?? "")?.nom ?? "";
  const nomLot = (id?: string) => depot.parId("lots", id ?? "")?.nom ?? "";
  const projets = depot.tous("projets").slice().sort((a, b) => a.code.localeCompare(b.code));
  const codeProjet = (id?: string) => projets.find((p) => p.id === id)?.code;
  const LIBELLE = { "Acceptée": "sans défaut", "Acceptée avec réserves": "défauts mineurs", "Refusée": "différée" } as const;

  for (const p of projets) {
    const D = `${p.code} – ${COURT[p.code] ?? p.nom}`;
    const pied = `${p.code} · exemple de démonstration, données fictives`;

    const m = mandatEnVigueur(depot.parProjet("mandats", p.id)) ?? depot.parProjet("mandats", p.id)[0];
    if (m) ecrire(D, `1 Mandat de projet ${p.code}`, blocsMandat(m, p.code), `Mandat de projet · ${p.code}`);

    for (const s of depot.tous("seances").filter((x) => x.projetId === p.id).sort((a, b) => a.date.localeCompare(b.date)))
      ecrire(`${D}/2 Procès-verbaux de séance`, `PV ${s.titre} du ${s.date}`, blocsSeance(s, { nomPersonne, fonctionPersonne, codeProjet, projet: `${p.code} – ${p.nom}` }));

    for (const c of depot.parProjet("contrats", p.id)) {
      const C = `${D}/3 Contrats et avenants`;
      ecrire(C, `${c.numero} ${c.type === "Mandat" ? "Contrat de mandat" : c.type === "Fourniture" ? "Contrat de fourniture" : "Contrat d'entreprise"} – ${nomEntreprise(c.entrepriseId)}`, blocsContrat(p, c, { entreprise: depot.parId("entreprises", c.entrepriseId), lot: nomLot(c.lotId), ao: depot.parId("appelsOffres", c.appelOffresId ?? "") }), pied);
      for (const a of c.avenants) ecrire(C, `${c.numero} Avenant ${a.numero}`, blocsAvenant(p, c, a, { entreprise: depot.parId("entreprises", c.entrepriseId) }), pied);
      const periode = periodesMetrees(depot.parProjet("metres", p.id), c.id)[0];
      if (periode) ecrire(`${D}/5 Suivi de chantier`, `Situation ${periode} – ${c.numero}`, blocsSituation(p, c, situation(depot.parProjet("metres", p.id), c.id, periode), periode, { entreprise: nomEntreprise(c.entrepriseId) }), pied);
    }

    const reserves = depot.parProjet("reserves", p.id);
    for (const x of depot.parProjet("receptions", p.id)) {
      const c = depot.parId("contrats", x.contratId ?? "");
      ecrire(`${D}/4 Réceptions`, `PV de réception (${LIBELLE[x.resultat]}) – ${x.objet}`, blocsReception(p, x, reserves.filter((r) => r.receptionId === x.id), { contrat: c ? `${c.numero} – ${c.objet}` : undefined, entreprise: nomEntreprise(c?.entrepriseId), nomEntreprise }), pied);
    }
    const ouvertes = reserves.filter((r) => r.statut !== "Levée");
    if (ouvertes.length) ecrire(`${D}/4 Réceptions`, "Liste des réserves ouvertes par entreprise", blocsReserves(p, ouvertes, { nomEntreprise, nomLot }, JOUR), pied);

    const S = `${D}/5 Suivi de chantier`;
    for (const g of depot.parProjet("regies", p.id)) { const c = depot.parId("contrats", g.contratId ?? ""); ecrire(S, `Bon de régie ${g.numero}`, blocsRegie(p, g, { contrat: c ? `${c.numero} · ${nomEntreprise(c.entrepriseId)}` : undefined }), pied); }
    const journal = depot.parProjet("journalChantier", p.id);
    for (const mois of [...new Set(journal.map((e) => moisDe(e.date)))]) ecrire(S, `Journal de chantier ${mois}`, blocsJournal(p, journal.filter((e) => moisDe(e.date) === mois), mois), pied);
    for (const k of depot.parProjet("constats", p.id).slice(0, 2)) ecrire(S, `Constat ${k.numero}`, blocsConstat(p, k, { entreprise: nomEntreprise(k.entrepriseId), lot: nomLot(k.lotId), auteur: nomPersonne(k.auteurId) }), pied);
  }

  for (const s of depot.tous("seances").filter((x) => !x.projetId)) ecrire("Groupe – Comité d'investissement", `PV ${s.titre} du ${s.date}`, blocsSeance(s, { nomPersonne, fonctionPersonne, codeProjet }));
  expect(n).toBeGreaterThan(150);
}, 120_000);
