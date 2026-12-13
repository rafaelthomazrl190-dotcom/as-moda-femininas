/* AS_Moda · modo dono
   Abre pelos 3 pontinhos > "Acessar como dono". A senha destrava a chave guardada (cifrada) em dono.json,
   e as mudanças são gravadas no pecas.json do site pelo GitHub. Os clientes veem em cerca de 1 minuto. */
(() => {
"use strict";
const REPO = "rafaelthomazrl190-dotcom/as-moda-femininas", RAMO = "main", API = "https://api.github.com";
const V = window.VITRINE;
const CATS = ["Vestidos", "Conjuntos", "Macacões", "Blusas", "Saias", "Calças", "Shorts", "Moda praia", "Bolsas", "Joias", "Aço inoxidável", "Acessórios"];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let chave = sessionStorage.getItem("asmoda_dono") || null;

/* ---------- visual ---------- */
document.head.insertAdjacentHTML("beforeend", `<style>
.dn-fundo{position:fixed;inset:0;z-index:100;background:rgba(20,10,8,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:var(--sans);color:var(--tinta)}
.dn-fundo.lado{justify-content:flex-end;align-items:stretch;padding:0}
.dn-caixa{width:min(100%,400px);background:var(--branco);border-radius:24px;padding:30px 24px;box-shadow:0 40px 80px -30px rgba(0,0,0,.7);animation:dnEntra .25s ease}
.dn-gaveta{width:min(100%,560px);height:100%;overflow-y:auto;background:var(--creme);animation:dnLado .3s ease}
@keyframes dnEntra{from{opacity:0;transform:translateY(10px)}} @keyframes dnLado{from{opacity:0;transform:translateX(30px)}}
.dn-caixa h2,.dn-gaveta h2{font-family:var(--serif);font-weight:400;font-size:32px;line-height:1;margin:0}
.dn-caixa p{color:var(--tinta-2);font-size:15px;margin:8px 0 20px}
.dn-gaveta header{position:sticky;top:0;z-index:2;background:var(--creme);display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid var(--linha)}
.dn-gaveta form{padding:20px 20px 40px}
.dn-x{width:44px;height:44px;border-radius:50%;border:1px solid var(--linha);background:var(--branco);font-size:22px;cursor:pointer;line-height:1;color:var(--tinta)}
.dn-campo{margin-bottom:16px}
.dn-campo label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}
.dn-campo small{display:block;color:var(--tinta-2);font-size:13px;margin-top:4px}
.dn-campo input,.dn-campo select,.dn-campo textarea{width:100%;min-height:48px;padding:10px 14px;border-radius:12px;border:1px solid var(--linha);background:#fff;font:16px var(--sans);color:var(--tinta)}
.dn-campo input:focus,.dn-campo select:focus{outline:none;border-color:var(--tinta);box-shadow:0 0 0 3px rgba(42,24,19,.1)}
.dn-duas{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dn-cor{display:grid;grid-template-columns:1fr 56px;gap:8px}
.dn-cor input[type=color]{width:56px;padding:4px;cursor:pointer}
.dn-fotos{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px}
.dn-foto{position:relative;aspect-ratio:3/4;border:2px dashed #cdb9a9;border-radius:14px;background:var(--branco);overflow:hidden;display:grid;place-items:center;text-align:center;font-size:13.5px;color:var(--tinta-2);padding:10px}
.dn-foto b{display:block;color:var(--tinta);font-size:14.5px;margin-bottom:4px}
.dn-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dn-foto input{position:absolute;inset:0;opacity:0;cursor:pointer}
.dn-foto .dn-tira{position:absolute;top:6px;right:6px;z-index:2;width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;cursor:pointer}
.dn-marca{display:flex;align-items:center;gap:10px;min-height:48px;font-weight:600;cursor:pointer}
.dn-marca input{width:22px;height:22px;accent-color:var(--vermelho)}
.dn-msg{padding:12px 14px;border-radius:12px;font-size:14.5px;margin-bottom:14px;background:#FCE8EA;color:#8A0F1C}
.dn-msg.ok{background:#E6F4EC;color:#14583A}
.dn-cheio{width:100%}
.dn-olho{position:relative}.dn-olho input{padding-right:84px}
.dn-olho button{position:absolute;right:6px;top:6px;height:36px;padding:0 10px;border:0;background:none;color:var(--tinta-2);font:600 13px var(--sans);cursor:pointer}
.dn-barra{position:sticky;top:0;z-index:50;background:var(--vermelho);color:#fff;font-family:var(--sans)}
.dn-barra .wrap{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px;flex-wrap:wrap;padding:6px 0}
.dn-barra b{font-size:14.5px}
.dn-barra span{font-size:13px;opacity:.85}
@media (max-width:620px){.dn-barra span{display:none}.dn-barra .wrap{flex-wrap:nowrap}.dn-barra b{white-space:nowrap}}
@media (max-width:480px){.dn-barra .wrap{flex-wrap:wrap;padding:8px 0}.dn-barra .wrap>div:last-child{width:100%;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px!important}.dn-barra button{padding:0 4px;font-size:12.5px;min-height:38px;white-space:nowrap}}
.dn-abas{display:flex;gap:6px;flex-wrap:wrap}
.dn-abas button{min-height:40px;padding:0 12px;border-radius:999px;border:1px solid var(--linha);background:#fff;font:600 13.5px var(--sans);color:var(--tinta);cursor:pointer}
.dn-abas button[aria-pressed=true]{background:var(--tinta);color:#fff;border-color:var(--tinta)}
.dn-pedido{background:var(--branco);border:1px solid var(--linha);border-radius:14px;padding:12px 14px;font-size:14px}
.dn-ptopo{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}
.dn-ptopo b{font-size:16px}.dn-ptopo span{font-size:12.5px;color:var(--tinta-2)}
.dn-pedido ul{margin:0 0 6px;padding-left:18px}.dn-pedido p{margin:0}
.dn-pacoes{display:grid;grid-template-columns:1fr 1.6fr;gap:6px;margin-top:10px}
.dn-pacoes button{min-height:42px;border-radius:12px;border:1px solid var(--linha);background:#fff;font:600 13px var(--sans);cursor:pointer;padding:0 6px}
.dn-pacoes .ok{background:#1F7A4D;color:#fff;border-color:#1F7A4D}.dn-pacoes .perigo{color:var(--vermelho);border-color:#f0c9ce}
.dn-pest{margin-top:8px!important;font-weight:700;color:var(--tinta-2)}
.dn-barra button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:none;color:#fff;font:700 13.5px var(--sans);cursor:pointer}
.dn-barra button.cheio{background:#fff;color:var(--vermelho);border-color:#fff}
.dn-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:120;background:var(--tinta);color:#fff;padding:12px 18px;border-radius:999px;font:14.5px var(--sans);max-width:calc(100% - 32px);text-align:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}
.dn-resumo{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:16px 20px 4px}
.dn-resumo div{background:var(--branco);border:1px solid var(--linha);border-radius:14px;padding:10px 12px}
.dn-resumo b{display:block;font-family:var(--serif);font-weight:400;font-size:28px;line-height:1.1}
.dn-resumo span{font-size:12.5px;color:var(--tinta-2)}
.dn-resumo .alerta b{color:var(--vermelho)}
.dn-busca{padding:12px 20px 0}
.dn-busca input{width:100%;min-height:46px;padding:10px 14px;border-radius:12px;border:1px solid var(--linha);background:#fff;font:16px var(--sans)}
.dn-lista{list-style:none;margin:0;padding:12px 20px 120px;display:grid;gap:8px}
.dn-item{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;background:var(--branco);border:1px solid var(--linha);border-radius:14px;padding:8px 10px}
.dn-item.mudou{border-color:var(--tinta);box-shadow:0 0 0 2px rgba(42,24,19,.08)}
.dn-item img{width:52px;height:66px;object-fit:cover;border-radius:8px}
.dn-item h3{font:600 14.5px/1.25 var(--sans);margin:0}
.dn-item p{margin:2px 0 0;font-size:12.5px;color:var(--tinta-2)}
.dn-item p.zero{color:var(--vermelho);font-weight:700}.dn-item p.baixo{color:#8A6A10;font-weight:700}
.dn-qtd{display:flex;align-items:center;gap:4px}
.dn-qtd button{width:40px;height:40px;border-radius:50%;border:1px solid var(--linha);background:#fff;font:700 20px var(--sans);color:var(--tinta);cursor:pointer;line-height:1}
.dn-qtd input{width:56px;height:40px;text-align:center;border-radius:10px;border:1px solid var(--linha);font:700 16px var(--sans);color:var(--tinta);padding:0 4px}
.dn-rodape{position:fixed;bottom:0;right:0;width:min(100%,560px);background:var(--creme);border-top:1px solid var(--linha);padding:12px 20px calc(12px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;z-index:3}
.dn-rodape small{flex:1;font-size:13px;color:var(--tinta-2)}
@media (max-width:420px){.dn-item{grid-template-columns:44px 1fr;}.dn-item img{width:44px;height:56px}.dn-qtd{grid-column:1/-1;justify-content:flex-end}}
.dn-trava{position:fixed;inset:0;z-index:110;background:rgba(255,251,245,.7);display:grid;place-items:center;font:700 16px var(--sans);color:var(--tinta)}
</style>`);

let toastT;
function toast(t) { let el = $("dn-toast"); if (!el) { el = document.createElement("div"); el.id = "dn-toast"; el.className = "dn-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 3600); }
function trava(texto) { let el = $("dn-trava"); if (!texto) { el && el.remove(); return; } if (!el) { el = document.createElement("div"); el.id = "dn-trava"; el.className = "dn-trava"; document.body.appendChild(el); } el.textContent = texto; }
function fundo(html, lado) { const f = document.createElement("div"); f.className = "dn-fundo" + (lado ? " lado" : ""); f.innerHTML = html; document.body.appendChild(f); document.body.style.overflow = "hidden";
  const fecha = () => { f.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", esc_); };
  const esc_ = e => { if (e.key === "Escape") fecha(); };
  document.addEventListener("keydown", esc_); f.addEventListener("click", e => { if (e.target === f || e.target.closest("[data-fechar]")) fecha(); });
  return { f, fecha }; }
const olhos = raiz => raiz.querySelectorAll("[data-olho]").forEach(b => b.onclick = () => { const i = raiz.querySelector("#" + b.dataset.olho); const v = i.type === "password"; i.type = v ? "text" : "password"; b.textContent = v ? "Esconder" : "Mostrar"; });

/* ---------- senha → chave ---------- */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function destrava(senha) {
  const r = await fetch("dono.json?t=" + Date.now(), { cache: "no-store" });
  if (!r.ok) throw new Error("sem-acesso");
  const d = await r.json();
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(d.salt), iterations: d.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(d.iv) }, k, b64(d.ct)).catch(() => { throw new Error("senha"); });
  return new TextDecoder().decode(claro);
}

/* ---------- GitHub ---------- */
async function gh(caminho, opc = {}) {
  const r = await fetch(API + caminho, { ...opc, headers: { Authorization: "Bearer " + chave, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(opc.body ? { "Content-Type": "application/json" } : {}) } });
  if (r.status === 401) { sai(); throw new Error("chave"); }
  if (!r.ok) throw Object.assign(new Error("github " + r.status), { status: r.status });
  return r.status === 204 ? null : r.json();
}
const utf8b64 = t => { const b = new TextEncoder().encode(t); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
async function leArquivo(arquivo, ref = RAMO) {
  try {
    const d = await gh(`/repos/${REPO}/contents/${arquivo}?ref=${ref}&t=${Date.now()}`);
    return JSON.parse(new TextDecoder().decode(b64(d.content.replace(/\n/g, ""))));
  } catch (e) { if (e.status === 404 && arquivo !== "pecas.json") return null; throw e; }
}
const lePecas = ref => leArquivo("pecas.json", ref);
/* muda: (lista) => lista nova ; arquivos: [{caminho, b64}] ; mudaPedidos: (pedidos, lista) => pedidos novos (opcional) */
async function grava(muda, arquivos, mensagem, mudaPedidos) {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const ref = await gh(`/repos/${REPO}/git/ref/heads/${RAMO}`);
    const pai = ref.object.sha;
    const commit = await gh(`/repos/${REPO}/git/commits/${pai}`);
    const antes = await lePecas(pai);
    const pedidosAntes = mudaPedidos ? (await leArquivo("pedidos.json", pai)) || [] : null;
    const lista = muda(antes, pedidosAntes);
    const itens = [];
    for (const a of arquivos) { const blob = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: JSON.stringify({ content: a.b64, encoding: "base64" }) }); itens.push({ path: a.caminho, mode: "100644", type: "blob", sha: blob.sha }); }
    const blobJson = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(JSON.stringify(lista, null, 1) + "\n"), encoding: "base64" }) });
    itens.push({ path: "pecas.json", mode: "100644", type: "blob", sha: blobJson.sha });
    let pedidosDepois = null;
    if (mudaPedidos) {
      pedidosDepois = mudaPedidos(pedidosAntes, antes);
      const bp = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(JSON.stringify(pedidosDepois, null, 1) + "\n"), encoding: "base64" }) });
      itens.push({ path: "pedidos.json", mode: "100644", type: "blob", sha: bp.sha });
    }
    const arvore = await gh(`/repos/${REPO}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree: itens }) });
    const novo = await gh(`/repos/${REPO}/git/commits`, { method: "POST", body: JSON.stringify({ message: mensagem, tree: arvore.sha, parents: [pai] }) });
    try { await gh(`/repos/${REPO}/git/refs/heads/${RAMO}`, { method: "PATCH", body: JSON.stringify({ sha: novo.sha }) }); V.pecas = lista; V.desenha(); return pedidosDepois; }
    catch (e) { if (e.status !== 422 && e.status !== 409) throw e; }
  }
  throw new Error("conflito");
}
const erroTexto = e => e.message === "chave" ? "O acesso do dono expirou. Fale com quem fez o site."
  : (e.status === 403 || e.status === 404) ? "O acesso do dono está sem permissão para gravar. Fale com quem fez o site."
  : "Não consegui salvar. Verifique a internet e tente de novo.";

/* ---------- fotos ---------- */
async function reduzFoto(arquivo) {
  let img;
  try { img = await createImageBitmap(arquivo, { imageOrientation: "from-image" }); }
  catch (e) { img = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = URL.createObjectURL(arquivo); }); }
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.84));
  const dados = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result.split(",")[1]); fr.readAsDataURL(blob); });
  return { b64: dados, url: URL.createObjectURL(blob) };
}

/* ---------- entrar / sair ---------- */
function telaSenha(depois) {
  const { f, fecha } = fundo(`<div class="dn-caixa" role="dialog" aria-modal="true" aria-labelledby="dn-t">
    <h2 id="dn-t">Acesso do dono</h2><p>Digite a senha para adicionar, editar e remover peças.</p>
    <form id="dn-entrar" novalidate><div id="dn-m"></div>
      <div class="dn-campo"><label for="dn-senha">Senha</label><div class="dn-olho"><input id="dn-senha" type="password" autocomplete="current-password" required><button type="button" data-olho="dn-senha">Mostrar</button></div></div>
      <button class="btn dn-cheio" type="submit">Entrar</button>
      <button class="btn ghost dn-cheio" type="button" data-fechar style="margin-top:10px;color:var(--tinta);border-color:var(--linha)">Voltar para o site</button>
    </form></div>`);
  olhos(f); setTimeout(() => $("dn-senha").focus(), 60);
  $("dn-entrar").onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector("[type=submit]"); b.disabled = true; b.textContent = "Conferindo…"; $("dn-m").innerHTML = "";
    try {
      const k = await destrava($("dn-senha").value);
      chave = k; await gh(`/repos/${REPO}`);
      sessionStorage.setItem("asmoda_dono", chave); fecha(); entra(depois);
    } catch (err) {
      chave = null;
      $("dn-m").innerHTML = `<div class="dn-msg">${err.message === "senha" ? "Senha errada." : err.message === "sem-acesso" ? "O acesso do dono ainda não foi configurado." : err.message === "chave" ? "O acesso do dono expirou. Fale com quem fez o site." : "Não consegui conferir agora. Verifique a internet."}</div>`;
      $("dn-senha").select();
    } finally { b.disabled = false; b.textContent = "Entrar"; }
  };
}
function entra(depois) {
  V.dono = true; V.desenha();
  if (!$("dn-barra")) document.body.insertAdjacentHTML("afterbegin", `<div class="dn-barra" id="dn-barra"><div class="wrap"><div><b>Modo dono</b> <span>· as mudanças aparecem para os clientes em ~1 minuto</span></div><div style="display:flex;gap:8px"><button type="button" class="cheio" id="dn-nova">+ Peça</button><button type="button" id="dn-est">Estoque</button><button type="button" id="dn-ped">Pedidos</button><button type="button" id="dn-sair">Sair</button></div></div></div>`);
  $("dn-nova").onclick = () => formulario(null);
  $("dn-est").onclick = () => telaEstoque();
  $("dn-ped").onclick = () => telaPedidos();
  $("dn-sair").onclick = () => { sai(); toast("Você saiu do modo dono."); };
  const item = $("menu-dono"); item.querySelector("span").textContent = "Adicionar peça (modo dono)";
  if (depois === "estoque") return telaEstoque();
  if (depois === "pedidos") return telaPedidos();
  document.getElementById("looks").scrollIntoView({ behavior: "smooth" });
  toast("Pronto! Você está no modo dono. As mudanças aparecem para os clientes em ~1 minuto.");
}
function sai() {
  chave = null; sessionStorage.removeItem("asmoda_dono"); V.dono = false; V.desenha();
  $("dn-barra") && $("dn-barra").remove(); $("menu-dono").querySelector("span").textContent = "Acessar como dono";
}

/* ---------- ações nos cartões ---------- */
document.getElementById("grade").addEventListener("click", async e => {
  const b = e.target.closest(".dono-acoes button"); if (!b || !V.dono) return;
  const id = b.closest(".look").dataset.id; const p = V.pecas.find(x => x.id === id); if (!p) return;
  if (b.dataset.acao === "editar") return formulario(p);
  if (b.dataset.acao === "repor") return telaEstoque(p.id);
  if (b.dataset.acao === "vendeu1") {
    trava("Salvando…");
    try {
      let resta = 0;
      await grava(l => l.map(x => { if (x.id !== id) return x; resta = Math.max(0, Number(x.estoque || 0) - 1); return { ...x, estoque: resta }; }), [], `Vendeu 1: ${p.nome}`);
      toast(resta === 0 ? "Vendeu a última! A peça ficou esgotada e some para os clientes." : `Pronto. Restam ${resta} no estoque.`);
    } catch (err) { toast(erroTexto(err)); }
    finally { trava(); }
    return;
  }
  if (b.dataset.acao === "remover" && !confirm(`Remover “${p.nome}” do site?\n\nSe ela só foi vendida, use “Vendida”: assim ela some para os clientes e fica guardada aqui.`)) return;
  const novo = { vender: "vendido", voltar: "disponivel" }[b.dataset.acao];
  trava("Salvando…");
  try {
    if (b.dataset.acao === "remover") await grava(l => l.filter(x => x.id !== id), [], `Remove peça: ${p.nome}`);
    else await grava(l => l.map(x => x.id === id ? { ...x, status: novo } : x), [], `${novo === "vendido" ? "Vendida" : "À venda"}: ${p.nome}`);
    toast(b.dataset.acao === "remover" ? "Peça removida." : novo === "vendido" ? "Marcada como vendida. Some para os clientes em ~1 minuto." : "Voltou para a vitrine.");
  } catch (err) { toast(erroTexto(err)); }
  finally { trava(); }
});

/* "VESTIDO", "vestido" e "Vestidos" viram a categoria que já existe; nova fica com só a 1ª letra maiúscula */
const chaveCat = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/(es|s)$/, "");
function arrumaCategoria(txt, existentes) {
  const igual = existentes.find(c => chaveCat(c) === chaveCat(txt));
  if (igual) return igual;
  const t = txt === txt.toUpperCase() ? txt.toLowerCase() : txt;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/* ---------- formulário ---------- */
function formulario(p) {
  const cats = [...new Set([...V.pecas.map(x => x.categoria), ...CATS])];
  const preco = v => v != null ? Number(v).toFixed(2).replace(".", ",") : "";
  const { f, fecha } = fundo(`<div class="dn-gaveta" role="dialog" aria-modal="true" aria-labelledby="dn-ft">
    <header><h2 id="dn-ft">${p ? "Editar peça" : "Nova peça"}</h2><button class="dn-x" type="button" data-fechar aria-label="Fechar">×</button></header>
    <form id="dn-form" novalidate><div id="dn-fm"></div>
      <div class="dn-fotos">
        <div class="dn-foto" id="dn-c-frente"><div><b>Foto da frente</b>${p ? "toque para trocar" : "obrigatória · toque para escolher"}</div><input type="file" accept="image/*" data-lado="frente" aria-label="Foto da frente"></div>
        <div class="dn-foto" id="dn-c-costas"><div><b>Foto de costas</b>opcional</div><input type="file" accept="image/*" data-lado="costas" aria-label="Foto de costas"></div>
      </div>
      <div class="dn-campo"><label for="dn-nome">Nome da peça</label><input id="dn-nome" maxlength="120" value="${esc(p?.nome)}" placeholder="Ex.: Vestido longo de alcinha"></div>
      <div class="dn-campo"><label for="dn-cat">Categoria</label><input id="dn-cat" list="dn-cats" value="${esc(p?.categoria)}" placeholder="Ex.: Vestidos, Bolsas, Joias"><datalist id="dn-cats">${cats.map(c => `<option value="${esc(c)}">`).join("")}</datalist><small>Escolha da lista ou escreva uma nova. Ela vira um filtro no site.</small></div>
      <div class="dn-duas">
        <div class="dn-campo"><label for="dn-preco">Preço (R$)</label><input id="dn-preco" inputmode="decimal" value="${preco(p?.preco)}" placeholder="Ex.: 129,90"></div>
        <div class="dn-campo"><label for="dn-antigo">Preço antigo</label><input id="dn-antigo" inputmode="decimal" value="${preco(p?.preco_antigo)}" placeholder="opcional"></div>
      </div>
      <div class="dn-campo" style="margin-top:-8px"><small>Sem preço, aparece “Consulte no WhatsApp”. O preço antigo aparece riscado, como promoção.</small></div>
      <div class="dn-campo"><label for="dn-cor">Cor</label><div class="dn-cor"><input id="dn-cor" maxlength="40" value="${esc(p?.cor)}" placeholder="Ex.: Vermelho"><input id="dn-corhex" type="color" value="${esc(p?.cor_hex || "#C4162A")}" aria-label="Escolher a cor"></div></div>
      <div class="dn-duas">
        <div class="dn-campo"><label for="dn-tam">Tamanhos</label><input id="dn-tam" maxlength="60" value="${esc(p?.tamanhos)}" placeholder="Ex.: P, M, G"></div>
        <div class="dn-campo"><label for="dn-qtd">Estoque (unidades)</label><input id="dn-qtd" type="number" inputmode="numeric" min="0" step="1" value="${p?.estoque ?? ""}" placeholder="Ex.: 5"></div>
      </div>
      <div class="dn-campo" style="margin-top:-8px"><small>Com estoque 0 a peça aparece como esgotada e some para os clientes. Deixe vazio se não quiser controlar.</small></div>
      <div class="dn-campo"><label for="dn-status">Situação</label><select id="dn-status"><option value="disponivel">À venda (aparece no site)</option><option value="vendido">Vendida (some para os clientes)</option></select></div>
      <label class="dn-marca"><input type="checkbox" id="dn-dest" ${p?.destaque ? "checked" : ""}> Destaque (aparece primeiro)</label>
      <button class="btn dn-cheio" type="submit" style="margin-top:10px">Salvar peça</button>
    </form></div>`, true);
  $("dn-status").value = p?.status || "disponivel";
  const novas = { frente: null, costas: null }; let tiraCostas = false;
  const mostra = (lado, src) => { const c = $("dn-c-" + lado); c.querySelectorAll("img,.dn-tira").forEach(x => x.remove()); if (src) { c.insertAdjacentHTML("afterbegin", `<img src="${esc(src)}" alt="">`); if (lado === "costas") c.insertAdjacentHTML("beforeend", `<button type="button" class="dn-tira" aria-label="Tirar a foto de costas">×</button>`); } };
  if (p) { mostra("frente", V.fotosLocais[p.id + "frente"] || p.frente); if (p.costas) mostra("costas", V.fotosLocais[p.id + "costas"] || p.costas); }
  f.querySelectorAll("input[type=file]").forEach(i => i.onchange = () => { const a = i.files[0]; if (!a) return; novas[i.dataset.lado] = a; if (i.dataset.lado === "costas") tiraCostas = false; mostra(i.dataset.lado, URL.createObjectURL(a)); });
  $("dn-c-costas").addEventListener("click", e => { if (e.target.closest(".dn-tira")) { e.preventDefault(); novas.costas = null; tiraCostas = true; mostra("costas", ""); } });
  const lerPreco = t => { t = String(t || "").replace(/[^\d,.]/g, ""); if (!t) return null; if (t.includes(",")) t = t.replace(/\./g, "").replace(",", "."); const n = Number(t); return isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
  const aviso = t => { $("dn-fm").innerHTML = `<div class="dn-msg">${esc(t)}</div>`; $("dn-fm").scrollIntoView({ block: "nearest" }); };

  $("dn-form").onsubmit = async e => {
    e.preventDefault(); $("dn-fm").innerHTML = "";
    const nome = $("dn-nome").value.trim(), catTxt = $("dn-cat").value.trim(), pr = lerPreco($("dn-preco").value), an = lerPreco($("dn-antigo").value);
    if (!p && !novas.frente) return aviso("Escolha a foto da frente.");
    if (!nome) return aviso("Escreva o nome da peça.");
    if (!catTxt) return aviso("Escolha ou escreva a categoria.");
    if (Number.isNaN(pr) || Number.isNaN(an)) return aviso("O preço precisa ser só número, por exemplo 129,90.");
    if (an != null && (pr == null || an <= pr)) return aviso("O preço antigo precisa ser maior que o preço atual.");
    const qtdTxt = $("dn-qtd").value.trim(), qtd = qtdTxt === "" ? null : Number(qtdTxt);
    if (qtd != null && (!Number.isInteger(qtd) || qtd < 0)) return aviso("O estoque precisa ser um número inteiro, como 0, 3 ou 10.");
    const b = e.target.querySelector("[type=submit]"); b.disabled = true; b.textContent = "Salvando…";
    try {
      const id = p ? p.id : "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const arquivos = [], campos = {
        nome, categoria: arrumaCategoria(catTxt, cats),
        cor: $("dn-cor").value.trim() || "", cor_hex: $("dn-cor").value.trim() ? $("dn-corhex").value : "",
        preco: pr, preco_antigo: an, tamanhos: $("dn-tam").value.trim(), estoque: qtd,
        status: $("dn-status").value, destaque: $("dn-dest").checked
      };
      for (const lado of ["frente", "costas"]) {
        if (!novas[lado]) continue;
        b.textContent = "Preparando a foto…";
        const ft = await reduzFoto(novas[lado]);
        const caminho = `img/pecas/${id}-${lado}-${Date.now().toString(36)}.jpg`;
        arquivos.push({ caminho, b64: ft.b64 }); campos[lado] = caminho; V.fotosLocais[id + lado] = ft.url;
      }
      if (tiraCostas && !novas.costas) campos.costas = "";
      b.textContent = "Salvando…";
      if (p) await grava(l => l.map(x => x.id === id ? { ...x, ...campos } : x), arquivos, `Edita peça: ${nome}`);
      else await grava(l => [{ id, ...campos, frente: campos.frente, costas: campos.costas || "", criado: new Date().toISOString().slice(0, 10) }, ...l], arquivos, `Nova peça: ${nome}`);
      fecha(); toast(p ? "Peça atualizada. Os clientes veem em ~1 minuto." : "Peça adicionada! Os clientes veem em ~1 minuto.");
    } catch (err) { aviso(erroTexto(err)); }
    finally { b.disabled = false; b.textContent = "Salvar peça"; }
  };
}

/* ---------- estoque ---------- */
function telaEstoque(foco) {
  const qtdDe = p => p.estoque == null || p.estoque === "" ? null : Number(p.estoque);
  const novo = {}; // id -> quantidade nova (null = não controla)
  const atual = p => (p.id in novo ? novo[p.id] : qtdDe(p));
  const { f, fecha } = fundo(`<div class="dn-gaveta" role="dialog" aria-modal="true" aria-labelledby="dn-et">
    <header><h2 id="dn-et">Estoque</h2><button class="dn-x" type="button" data-fechar aria-label="Fechar">×</button></header>
    <div class="dn-resumo" id="dn-res"></div>
    <div class="dn-busca"><input id="dn-q" type="search" placeholder="Procurar peça" aria-label="Procurar peça"></div>
    <ul class="dn-lista" id="dn-lista"></ul>
    <div class="dn-rodape"><small id="dn-falta">Use − e + ou digite a quantidade.</small><button class="btn" type="button" id="dn-salva-est" disabled>Salvar estoque</button></div>
  </div>`, true);
  const resumo = () => {
    const ps = V.pecas.filter(p => p.status === "disponivel");
    const tot = ps.reduce((s, p) => s + (atual(p) || 0), 0);
    const zero = ps.filter(p => atual(p) === 0).length, baixo = ps.filter(p => { const q = atual(p); return q != null && q > 0 && q <= 2; }).length;
    $("dn-res").innerHTML = `<div><b>${tot}</b><span>unidades no total</span></div><div class="${baixo ? "alerta" : ""}"><b>${baixo}</b><span>acabando (1 ou 2)</span></div><div class="${zero ? "alerta" : ""}"><b>${zero}</b><span>esgotadas</span></div>`;
    const n = Object.keys(novo).length;
    $("dn-salva-est").disabled = !n; $("dn-falta").textContent = n ? `${n} ${n === 1 ? "peça alterada" : "peças alteradas"}, falta salvar.` : "Use − e + ou digite a quantidade.";
  };
  const linha = p => {
    const q = atual(p);
    const sit = p.status !== "disponivel" ? `<p>Vendida</p>` : q == null ? `<p>Sem controle de estoque</p>` : q === 0 ? `<p class="zero">Esgotada · some para os clientes</p>` : q <= 2 ? `<p class="baixo">Acabando</p>` : `<p>${esc(p.categoria)}</p>`;
    return `<li class="dn-item${p.id in novo ? " mudou" : ""}" data-id="${esc(p.id)}">
      <img src="${esc(V.fotosLocais[p.id + "frente"] || p.frente)}" alt="" loading="lazy">
      <div><h3>${esc(p.nome)}</h3>${sit}</div>
      <div class="dn-qtd"><button type="button" data-m="-1" aria-label="Tirar 1: ${esc(p.nome)}">−</button><input type="number" inputmode="numeric" min="0" step="1" value="${q ?? ""}" placeholder="—" aria-label="Estoque de ${esc(p.nome)}"><button type="button" data-m="1" aria-label="Pôr 1: ${esc(p.nome)}">+</button></div>
    </li>`;
  };
  const desenha = () => {
    const t = $("dn-q").value.trim().toLowerCase();
    const ps = V.pecas.filter(p => !t || (p.nome + " " + p.categoria).toLowerCase().includes(t))
      .sort((a, b) => { const qa = atual(a), qb = atual(b); return (qa ?? 999) - (qb ?? 999); });
    $("dn-lista").innerHTML = ps.length ? ps.map(linha).join("") : `<li class="dn-item" style="display:block">Nenhuma peça encontrada.</li>`;
    resumo();
  };
  const muda = (id, q) => {
    const p = V.pecas.find(x => x.id === id);
    if (q === qtdDe(p)) delete novo[id]; else novo[id] = q;
    const li = $("dn-lista").querySelector(`[data-id="${CSS.escape(id)}"]`);
    const tmp = document.createElement("ul"); tmp.innerHTML = linha(p); li.replaceWith(tmp.firstElementChild); resumo();
  };
  $("dn-lista").addEventListener("click", e => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    const id = b.closest(".dn-item").dataset.id, p = V.pecas.find(x => x.id === id);
    muda(id, Math.max(0, (atual(p) || 0) + Number(b.dataset.m)));
    $("dn-lista").querySelector(`[data-id="${CSS.escape(id)}"] [data-m="${b.dataset.m}"]`)?.focus();
  });
  $("dn-lista").addEventListener("change", e => {
    const i = e.target.closest("input"); if (!i) return;
    const id = i.closest(".dn-item").dataset.id, v = i.value.trim();
    const q = v === "" ? null : Math.max(0, Math.floor(Number(v)));
    muda(id, Number.isFinite(q) || q === null ? q : null);
  });
  $("dn-q").oninput = desenha;
  $("dn-salva-est").onclick = async () => {
    const b = $("dn-salva-est"); b.disabled = true; b.textContent = "Salvando…";
    try {
      const n = Object.keys(novo).length;
      await grava(l => l.map(x => x.id in novo ? { ...x, estoque: novo[x.id] } : x), [], `Estoque: ${n} ${n === 1 ? "peça" : "peças"}`);
      Object.keys(novo).forEach(k => delete novo[k]); desenha();
      toast("Estoque salvo! Os clientes veem em ~1 minuto.");
    } catch (err) { toast(erroTexto(err)); }
    finally { b.textContent = "Salvar estoque"; resumo(); }
  };
  const fechaX = f.querySelector(".dn-x"); fechaX.addEventListener("click", e => { if (Object.keys(novo).length && !confirm("Você mudou o estoque e não salvou. Sair mesmo assim?")) { e.stopPropagation(); } }, true);
  desenha();
  if (foco) setTimeout(() => $("dn-lista").querySelector(`[data-id="${CSS.escape(foco)}"] input`)?.focus(), 80);
}

/* ---------- pedidos que chegaram pela sacola ---------- */
function telaPedidos() {
  const ESTADO = { aguardando: "Aguardando", confirmado: "Venda feita", cancelado: "Cancelado" };
  const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  let pedidos = null, filtro = "aguardando";
  const { f } = fundo(`<div class="dn-gaveta" role="dialog" aria-modal="true" aria-labelledby="dn-pt">
    <header><h2 id="dn-pt">Pedidos</h2><button class="dn-x" type="button" data-fechar aria-label="Fechar">×</button></header>
    <div class="dn-busca"><div class="dn-abas" role="group" aria-label="Mostrar">
      <button type="button" data-f="aguardando" aria-pressed="true">Aguardando</button><button type="button" data-f="confirmado" aria-pressed="false">Venda feita</button><button type="button" data-f="cancelado" aria-pressed="false">Cancelados</button>
    </div><small style="display:block;color:var(--tinta-2);font-size:12.5px;margin-top:8px">As peças do pedido já saíram do estoque. Se a cliente desistir, toque em <b>Cancelar</b> e elas voltam para o estoque.</small></div>
    <ul class="dn-lista" id="dn-pl"><li class="dn-item" style="display:block">Carregando…</li></ul>
  </div>`, true);
  const desenha = () => {
    const vis = (pedidos || []).filter(p => p.status === filtro);
    f.querySelectorAll(".dn-abas [data-f]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.f === filtro); const n = (pedidos || []).filter(p => p.status === b.dataset.f).length; b.textContent = { aguardando: "Aguardando", confirmado: "Venda feita", cancelado: "Cancelados" }[b.dataset.f] + (n ? ` (${n})` : ""); });
    $("dn-pl").innerHTML = vis.length ? vis.map(p => `<li class="dn-pedido" data-c="${esc(p.codigo)}">
      <div class="dn-ptopo"><b>${esc(p.codigo)}</b><span>${new Date(p.data).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></div>
      <ul>${p.itens.map(i => `<li>${i.qtd}× ${esc(i.nome)}${i.tam ? " · Tam. " + esc(i.tam) : ""}${i.preco != null ? " · " + brl(i.preco * i.qtd) : " · a consultar"}</li>`).join("")}</ul>
      <p><b>Total: ${brl(p.total || 0)}</b>${p.sem_preco ? " + peças a consultar" : ""} · ${esc(p.receber || "")}</p>
      ${p.status === "aguardando" ? `<div class="dn-pacoes"><button type="button" class="ok" data-a="confirmado">Venda feita</button><button type="button" class="perigo" data-a="cancelado">Cancelar e devolver ao estoque</button></div>` : `<p class="dn-pest">${ESTADO[p.status] || p.status}</p>`}
    </li>`).join("") : `<li class="dn-item" style="display:block">${filtro === "aguardando" ? "Nenhum pedido esperando. Quando uma cliente finalizar a sacola, o pedido aparece aqui." : "Nada por aqui."}</li>`;
  };
  f.querySelector(".dn-abas").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filtro = b.dataset.f; desenha(); });
  $("dn-pl").addEventListener("click", async e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const codigo = b.closest("[data-c]").dataset.c, acao = b.dataset.a;
    if (acao === "cancelado" && !confirm(`Cancelar o pedido ${codigo}? As peças voltam para o estoque.`)) return;
    trava("Salvando…");
    try {
      let alvo = null;
      const novos = await grava((lista, peds) => {
        alvo = (peds || []).find(p => p.codigo === codigo);
        if (!alvo || alvo.status !== "aguardando" || acao !== "cancelado") return lista;
        const volta = {}; alvo.itens.forEach(i => volta[i.id] = (volta[i.id] || 0) + i.qtd);
        return lista.map(p => volta[p.id] && p.estoque != null && p.estoque !== "" ? { ...p, estoque: Number(p.estoque) + volta[p.id] } : p);
      }, [], `${acao === "cancelado" ? "Cancela" : "Confirma"} pedido ${codigo}`,
      peds => peds.map(p => p.codigo === codigo && p.status === "aguardando" ? { ...p, status: acao, atualizado: new Date().toISOString() } : p));
      pedidos = novos; desenha();
      toast(acao === "cancelado" ? `Pedido ${codigo} cancelado. As peças voltaram para o estoque.` : `Pedido ${codigo} marcado como venda feita.`);
    } catch (err) { toast(erroTexto(err)); }
    finally { trava(); }
  });
  leArquivo("pedidos.json").then(l => { pedidos = l || []; desenha(); }).catch(err => { $("dn-pl").innerHTML = `<li class="dn-item" style="display:block">${esc(erroTexto(err))}</li>`; });
}

window.DONO = {
  abrir(alvo) {
    const vai = () => alvo === "estoque" ? telaEstoque() : alvo === "pedidos" ? telaPedidos() : formulario(null);
    if (V.dono || chave) { if (!V.dono) entra(alvo); else vai(); return; }
    telaSenha(alvo);
  }
};
})();
