// Version artefact (npm run artefact) vérifiée dans les conditions d'un artefact claude.ai : la page
// artefact/prism.html et les deux fichiers de dist-artefact/ servis seuls sous un sous-chemin, sans serveur
// d'API, avec une visionneuse simulée pour les téléchargements et pour Claude.
//
//   npm run artefact && node verification/artefact.cjs
//
// La vraie visionneuse (demandes d'accord, réponses de Claude) ne se vérifie que dans claude.ai.
const fs = require("node:fs"), http = require("node:http"), path = require("node:path");
function navigateur() {
  // Playwright n'est pas une dépendance du projet : « npm i -D playwright && npx playwright install chromium »,
  // ou PRISM_PLAYWRIGHT=<chemin du module> et PRISM_CHROMIUM=<exécutable> si un navigateur est déjà installé.
  let playwright;
  try { playwright = require(process.env.PRISM_PLAYWRIGHT || "playwright"); }
  catch { console.error("Playwright est introuvable. Installez-le (npm i -D playwright && npx playwright install chromium) ou renseignez PRISM_PLAYWRIGHT."); process.exit(2); }
  return playwright.chromium.launch(process.env.PRISM_CHROMIUM ? { executablePath: process.env.PRISM_CHROMIUM } : {});
}
const RACINE = path.join(__dirname, ".."), PORT = 8795;
// Le même squelette que celui dont la publication entoure la page
const SQUELETTE = (page) => `<!doctype html><html><head><meta charset=utf8><link rel=icon href="data:,"><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>${page}</body></html>`;
const serveur = http.createServer((req, res) => {
  const nom = req.url.replace(/^\/sous\/chemin\//, "").split("?")[0];
  if (nom === "index.html") return res.setHeader("content-type", "text/html; charset=utf-8").end(SQUELETTE(fs.readFileSync(path.join(RACINE, "artefact/prism.html"), "utf8")));
  if (nom === "prism.js" || nom === "prism.css") return res.setHeader("content-type", nom.endsWith(".js") ? "text/javascript" : "text/css").end(fs.readFileSync(path.join(RACINE, "dist-artefact", nom)));
  res.statusCode = 404; res.end();
});
(async () => {
  await new Promise((ok) => serveur.listen(PORT, ok));
  const b = await navigateur();
  let echecs = 0; const ok = (n, v, d = "") => { if (!v) echecs++; console.log(v ? "✓" : "✗", n, d); };
  for (const [nom, options] of [["bureau", { viewport: { width: 1440, height: 1000 } }], ["téléphone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await b.newContext(options);
    await ctx.addInitScript(() => {
      window.__fichiers = []; window.__questions = [];
      const sample = async (entree, o) => { window.__questions.push(entree); o?.onText?.({ text: "Réponse ", delta: "Réponse " }); o?.onText?.({ text: "Réponse simulée.", delta: "simulée." }); return { text: "Réponse simulée.", truncated: false }; };
      sample.json = async (entree) => { window.__questions.push(entree); return { risques: [{ titre: "Risque simulé", description: "d", categorie: "Délais", probabilite: 9, impact: 2, mesures: "m", impactFinancier: 1200.4 }] }; };
      window.claude = { use: async (n) => (n === "downloads" ? { save: async (r) => { window.__fichiers.push([r.filename, r.data.size]); return { status: "saved" }; } } : n === "sample" ? sample : null) };
    });
    const p = await ctx.newPage();
    const erreurs = []; p.on("pageerror", (e) => erreurs.push("PAGE " + e.message.slice(0, 200))); p.on("console", (m) => m.type() === "error" && erreurs.push(m.text().slice(0, 200)));
    p.on("response", (r) => { if (r.status() >= 400) erreurs.push(`${r.status()} ${r.url()}`); }); const requetes = []; p.on("request", (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith("/sous/chemin/") && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) requetes.push(r.url()); });
    await p.goto(`http://localhost:${PORT}/sous/chemin/index.html`, { waitUntil: "networkidle" });
    await p.waitForSelector("header", { timeout: 60000 }); await p.waitForTimeout(1500);
    ok(`${nom} : s'ouvre directement sur la démonstration`, (await p.getByText("Bonjour, Vincent").count()) === 1);
    ok(`${nom} : l'adresse ne change pas`, new URL(p.url()).pathname === "/sous/chemin/index.html");
    const menu = async () => { if (nom === "téléphone") await p.waitForTimeout(400); if (nom === "téléphone" && (await p.locator("div.fixed.inset-0.z-40:visible").count()) === 0) { await p.locator("header button").first().click(); await p.waitForTimeout(300); } };
    const visites = [];
    for (const lien of ["Portefeuille", "Pilotage groupe", "ComInv", "Ressources", "Entreprises", "Archives", "Administration"]) {
      await menu(); await p.locator("aside:visible").getByRole("link", { name: lien, exact: true }).first().click(); await p.waitForTimeout(500);
      visites.push((await p.locator("h1").first().textContent().catch(() => "?")) ?? "?");
    }
    ok(`${nom} : navigation générale`, visites.join("|") === "Portefeuille|Pilotage groupe|ComInv|Ressources|Entreprises & parties prenantes|Archives|Administration", visites.join("|"));
    await menu(); await p.locator("aside select:visible").first().selectOption({ label: await p.locator("aside select option").filter({ hasText: "DSE-2025-0073" }).first().textContent() }); await p.waitForTimeout(700);
    const ecrans = [];
    for (const lien of ["Synthèse", "Planification", "Tâches", "Risques", "Organisation", "Finances", "Appels d'offres", "Contrats et factures", "Suivi de chantier", "Autorisations et foncier", "Mandat et phases", "Rapports", "Décisions", "Validations", "Documents", "Historique"]) {
      await menu(); await p.locator("aside:visible").getByRole("link", { name: lien }).first().click(); await p.waitForTimeout(450);
      const vide = (await p.locator("main [data-vide]").count()) > 0 && (await p.locator("main table tbody tr, main li, main article").count()) === 0;
      const deborde = await p.evaluate(() => { const m = document.querySelector("main"); return Math.max(document.documentElement.scrollWidth - window.innerWidth, m ? m.scrollWidth - m.clientWidth : 0); });
      if (vide || (nom === "téléphone" && deborde > 0)) ecrans.push(`${lien}${vide ? " [vide]" : ""}${deborde > 0 ? ` [déborde ${deborde}]` : ""}`);
    }
    ok(`${nom} : les seize écrans du projet de l'hôpital`, ecrans.length === 0, ecrans.join(", "));
    if (nom === "bureau") {
      await p.locator("aside:visible").getByRole("link", { name: "Contrats et factures" }).first().click(); await p.waitForTimeout(400);
      await p.locator("main table tbody tr").first().click(); await p.waitForTimeout(500);
      await p.getByRole("button", { name: "Contrat (Word)" }).click(); await p.waitForTimeout(1200);
      const f = await p.evaluate(() => window.__fichiers);
      ok("bureau : l'export Word passe par la visionneuse", f.length === 1 && /\.docx$/.test(f[0][0]) && f[0][1] > 3000, JSON.stringify(f));
      await p.locator("aside:visible").getByRole("link", { name: "Synthèse" }).first().click(); await p.waitForTimeout(400);
      await p.getByRole("button", { name: "Imprimer / PDF" }).click(); await p.waitForTimeout(300);
      ok("bureau : l'impression explique pourquoi elle n'est pas possible", (await p.getByText(/impression n'est pas possible dans un artefact/).count()) >= 1);
      await p.locator("aside:visible").getByRole("link", { name: "Risques" }).first().click(); await p.waitForTimeout(400);
      await p.getByRole("button", { name: /Suggérer avec l'IA/ }).click(); await p.waitForTimeout(900);
      ok("bureau : suggestion de risques par Claude, valeurs bornées", (await p.getByText("Risque simulé").count()) >= 1);
      await p.keyboard.press("Escape");
      await p.getByRole("button", { name: /Assistant IA/ }).first().click(); await p.waitForTimeout(500);
      const champ = p.locator("textarea").last(); await champ.fill("Où en est le budget ?"); await champ.press("Enter"); await p.waitForTimeout(1200);
      const q = await p.evaluate(() => window.__questions.at(-1));
      ok("bureau : l'assistant interroge Claude avec les consignes et les données du projet", Array.isArray(q) && q[0].role === "user" && q[0].content.includes("Tu es l'assistant IA intégré à PRISM") && q[0].content.includes("DSE-2025-0073") && q.at(-1).content === "Où en est le budget ?" && (await p.getByText("Réponse simulée.").count()) >= 1);
    }
    ok(`${nom} : aucune requête hors de la page`, requetes.length === 0, requetes.slice(0, 3).join(" "));
    ok(`${nom} : aucune erreur`, erreurs.length === 0, erreurs.slice(0, 3).join(" | "));
    await ctx.close();
  }
  await b.close(); serveur.close();
  console.log(echecs ? `${echecs} contrôle(s) en échec` : "Tous les contrôles passent"); process.exit(echecs ? 1 : 0);
})();
