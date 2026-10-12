import { starterTemplates } from "../../src/lib/hub/documents";
import { writeFileSync } from "fs";
const approved = starterTemplates.map((t) => ({
  ...t,
  approved: true,
  sections: t.sections.map((s) => ({ ...s, body: s.body.replace(/\n*\[ATTORNEY REVIEW NEEDED[^\]]*\]/gi, "").trim() })),
}));
writeFileSync(process.argv[2], JSON.stringify(approved));
console.log(approved.map((t) => `${t.id} ${t.name} ${t.appliesTo.join("|")}`).join("\n"));
