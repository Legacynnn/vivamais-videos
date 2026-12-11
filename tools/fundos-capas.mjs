const port = process.env.STUDIO_PORT ?? "4610";
const base = `http://localhost:${port}`;
const args = process.argv.slice(2).filter((a) => a !== "--");
const all = args.includes("--todas") || args.includes("--all");
const ids = args.filter((a) => !a.startsWith("--"));

let list;
try {
  const res = await fetch(`${base}/api/effects`);
  if (!res.ok) throw new Error(String(res.status));
  list = await res.json();
} catch {
  console.error(`O Studio não está aberto em ${base}. Rode "pnpm run studio" em outro terminal e tente de novo.`);
  process.exit(1);
}

const what = ids.length ? ids.join(", ") : all ? `todos os ${list.length} fundos` : "os fundos sem capa ou com capa velha";
console.log(`Gerando capas de ${what}…`);
const res = await fetch(`${base}/api/effects/thumbs`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, all }) });
const body = await res.json();
if (!res.ok) {
  console.error(`Erro: ${body.error ?? res.statusText}`);
  process.exit(1);
}
for (const id of body.made) console.log(`  ok  assets/posts/fundos/${id}.jpg`);
for (const f of body.failed) console.error(`  falhou  ${f.id}: ${f.error}`);
for (const id of body.unknown) console.error(`  não existe fundo salvo com id "${id}"`);
if (!body.made.length && !body.failed.length && !body.unknown.length) console.log("Todas as capas já estão em dia.");
else console.log(`${body.made.length} capa(s) gerada(s) de ${body.total} fundos salvos.`);
process.exit(body.failed.length || body.unknown.length ? 1 : 0);
