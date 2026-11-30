// Tournée de vérification dans un vrai navigateur : chaque écran de chaque projet de la démonstration,
// au bureau et au téléphone (aucune erreur, aucun écran vide, rien qui dépasse en largeur), puis, si une
// adresse du réseau est donnée, la saisie de chantier depuis un autre appareil (contexte non sécurisé).
//
//   npm run pret-a-lancer && (cd pret-a-lancer && PORT=8790 PRISM_RESEAU=1 node serveur.mjs) &
//   node verification/tournee.cjs http://localhost:8790 [http://<adresse du réseau>:8790]
//
// La base du navigateur de test est vide à chaque passage : la démonstration y est chargée d'abord.
function navigateur() {
  // Playwright n'est pas une dépendance du projet : « npm i -D playwright && npx playwright install chromium »,
  // ou PRISM_PLAYWRIGHT=<chemin du module> et PRISM_CHROMIUM=<exécutable> si un navigateur est déjà installé.
  let playwright;
  try { playwright = require(process.env.PRISM_PLAYWRIGHT || "playwright"); }
  catch { console.error("Playwright est introuvable. Installez-le (npm i -D playwright && npx playwright install chromium) ou renseignez PRISM_PLAYWRIGHT."); process.exit(2); }
  return playwright.chromium.launch(process.env.PRISM_CHROMIUM ? { executablePath: process.env.PRISM_CHROMIUM } : {});
}
const LOCAL = process.argv[2] || "http://localhost:8787", RESEAU = process.argv[3];
const PRJ = "/projets/prj-dse-2025-0073";
const CONSTRUCTION = ["den-2024-0210", "den-2025-0045", "den-2025-0127", "den-2026-0088", "dde-2025-0061", "dde-2023-0034", "dse-2025-0073", "dse-2026-0105"];
const SOCLE = ["dfi-2025-0140", "dgc-2026-0031", "dg-2026-0002"];
const ECRANS_SOCLE = ["", "/planning", "/taches", "/risques", "/organisation", "/finances", "/mandat", "/rapports", "/decisions", "/validations", "/documents", "/historique"];
const ECRANS_CONSTRUCTION = [...ECRANS_SOCLE, "/appels-offres", "/contrats", "/chantier", "/chantier?onglet=seances", "/chantier?onglet=constats", "/chantier?onglet=reserves", "/chantier?onglet=regies", "/chantier?onglet=metres", "/juridique"];
const PAGES = ["/", "/portefeuille", "/pilotage", "/cominv", "/ressources", "/entreprises", "/archives", "/acces",
  "/administration", "/administration/types", "/administration/configuration", "/administration/connecteurs", "/administration/qualite", "/administration/journal", "/administration/couverture", "/administration/sauvegarde",
  ...CONSTRUCTION.flatMap((n) => ECRANS_CONSTRUCTION.map((e) => `/projets/prj-${n}${e}`)), ...SOCLE.flatMap((n) => ECRANS_SOCLE.map((e) => `/projets/prj-${n}${e}`)),
  "/projets/prj-den-2026-0088/appels-offres/cen-ao-chd", "/projets/prj-den-2024-0210/contrats/bar-ctr-gc", PRJ + "/contrats/hop-ctr-pac", "/projets/prj-dde-2023-0034/contrats/pht-ctr-bat"];
const demo = async (page, base) => { await page.goto(base, { waitUntil: "networkidle" }); await page.getByRole("button", { name: "Charger la démonstration" }).click(); await page.waitForSelector("header", { timeout: 40000 }); await page.waitForTimeout(2500); };

(async () => {
  const b = await navigateur();
  let echecs = 0;
  const ok = (nom, v, detail = "") => { if (!v) echecs++; console.log(v ? "✓" : "✗", nom, detail); };

  for (const [nom, options] of [["bureau", { viewport: { width: 1440, height: 1000 } }], ["téléphone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await b.newContext(options);
    const p = await ctx.newPage();
    let erreurs = [];
    p.on("console", (m) => m.type() === "error" && erreurs.push(m.text().slice(0, 200)));
    p.on("pageerror", (e) => erreurs.push("PAGE: " + e.message.slice(0, 300)));
    await demo(p, LOCAL);
    const defauts = [];
    for (const chemin of PAGES) {
      erreurs = [];
      await p.goto(LOCAL + chemin, { waitUntil: "networkidle" });
      await p.waitForTimeout(350);
      const titre = await p.locator("h1").first().textContent({ timeout: 3000 }).catch(() => null);
      const introuvable = /introuvable/i.test(titre ?? "") || (await p.locator("main [data-vide]").count()) > 0 && (await p.locator("main table tbody tr, main li, main article").count()) === 0;
      const deborde = await p.evaluate(() => { const m = document.querySelector("main"); return Math.max(document.documentElement.scrollWidth - window.innerWidth, m ? m.scrollWidth - m.clientWidth : 0); });
      if (!titre || introuvable || erreurs.length || (nom === "téléphone" && deborde > 0)) defauts.push(`${chemin} ${!titre ? "[sans titre]" : ""}${introuvable ? "[introuvable ou vide]" : ""} ${erreurs.slice(0, 2).join(" | ")} ${deborde > 0 ? `[déborde de ${deborde} px]` : ""}`);
    }
    ok(`${nom} : ${PAGES.length} pages sans erreur${nom === "téléphone" ? " ni défilement horizontal" : ""}`, defauts.length === 0, defauts.length ? "\n   " + defauts.join("\n   ") : "");
    await ctx.close();
  }

  if (RESEAU) {
    // Depuis un autre appareil du réseau : HTTP simple, donc contexte non sécurisé
    const tel = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const t = await tel.newPage();
    const err = [];
    t.on("pageerror", (e) => err.push(e.message.slice(0, 300)));
    await demo(t, RESEAU);
    ok("réseau : contexte non sécurisé (comme un téléphone en HTTP)", (await t.evaluate(() => window.isSecureContext)) === false);
    await t.goto(RESEAU + PRJ + "/chantier", { waitUntil: "networkidle" });
    await t.getByRole("button", { name: "Constat", exact: true }).first().click();
    await t.waitForTimeout(400);
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    await t.locator("input[type=file][multiple]").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: png });
    await t.waitForTimeout(1200);
    await t.getByPlaceholder(/Enrobage insuffisant/).fill("Regard R14 : échelons manquants");
    await t.getByRole("button", { name: "Enregistrer", exact: true }).click();
    await t.waitForTimeout(600);
    ok("réseau : constat avec photo enregistré depuis le téléphone", (await t.getByText("Regard R14 : échelons manquants").count()) >= 1);
    await t.goto(RESEAU + PRJ + "/chantier?onglet=reserves", { waitUntil: "networkidle" });
    await t.waitForTimeout(400);
    const avant = await t.getByRole("button", { name: /Lever la réserve/ }).count();
    await t.getByRole("button", { name: /Lever la réserve/ }).first().click();
    await t.waitForTimeout(400);
    ok("réseau : réserve levée d'un geste", (await t.getByRole("button", { name: /Lever la réserve/ }).count()) === avant - 1);
    ok("réseau : aucune erreur de page", err.length === 0, err.join(" | "));
    const r = await t.evaluate(async () => (await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).status);
    ok("réseau : l'assistant est refusé hors du poste (403)", r === 403, String(r));
  }
  await b.close();
  console.log(echecs ? `${echecs} contrôle(s) en échec` : "Tous les contrôles passent");
  process.exit(echecs ? 1 : 0);
})();
