/* AS_Moda · modo dono
   Abre pelos 3 pontinhos > "Acessar como dono". A senha destrava a chave guardada (cifrada) em dono.json,
   e as mudanças são gravadas no pecas.json do site pelo GitHub. Os clientes veem em cerca de 1 minuto. */
(() => {
"use strict";
const REPO = "rafaelthomazrl190-dotcom/as-moda-itacoatiara", RAMO = "main", API = "https://api.github.com";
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
@media (max-width:620px){.dn-barra span{display:none}.dn-barra .wrap{flex-wrap:nowrap}}
.dn-barra button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:none;color:#fff;font:700 13.5px var(--sans);cursor:pointer}
.dn-barra button.cheio{background:#fff;color:var(--vermelho);border-color:#fff}
.dn-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:120;background:var(--tinta);color:#fff;padding:12px 18px;border-radius:999px;font:14.5px var(--sans);max-width:calc(100% - 32px);text-align:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}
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
async function lePecas() {
  const d = await gh(`/repos/${REPO}/contents/pecas.json?ref=${RAMO}&t=${Date.now()}`);
  return JSON.parse(new TextDecoder().decode(b64(d.content.replace(/\n/g, ""))));
}
/* muda: (lista) => lista nova ; arquivos: [{caminho, b64}] */
async function grava(muda, arquivos, mensagem) {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const ref = await gh(`/repos/${REPO}/git/ref/heads/${RAMO}`);
    const pai = ref.object.sha;
    const commit = await gh(`/repos/${REPO}/git/commits/${pai}`);
    const lista = muda(await lePecas());
    const itens = [];
    for (const a of arquivos) { const blob = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: JSON.stringify({ content: a.b64, encoding: "base64" }) }); itens.push({ path: a.caminho, mode: "100644", type: "blob", sha: blob.sha }); }
    const blobJson = await gh(`/repos/${REPO}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(JSON.stringify(lista, null, 1) + "\n"), encoding: "base64" }) });
    itens.push({ path: "pecas.json", mode: "100644", type: "blob", sha: blobJson.sha });
    const arvore = await gh(`/repos/${REPO}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree: itens }) });
    const novo = await gh(`/repos/${REPO}/git/commits`, { method: "POST", body: JSON.stringify({ message: mensagem, tree: arvore.sha, parents: [pai] }) });
    try { await gh(`/repos/${REPO}/git/refs/heads/${RAMO}`, { method: "PATCH", body: JSON.stringify({ sha: novo.sha }) }); V.pecas = lista; V.desenha(); return; }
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
function telaSenha() {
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
      sessionStorage.setItem("asmoda_dono", chave); fecha(); entra();
    } catch (err) {
      chave = null;
      $("dn-m").innerHTML = `<div class="dn-msg">${err.message === "senha" ? "Senha errada." : err.message === "sem-acesso" ? "O acesso do dono ainda não foi configurado." : err.message === "chave" ? "O acesso do dono expirou. Fale com quem fez o site." : "Não consegui conferir agora. Verifique a internet."}</div>`;
      $("dn-senha").select();
    } finally { b.disabled = false; b.textContent = "Entrar"; }
  };
}
function entra() {
  V.dono = true; V.desenha();
  if (!$("dn-barra")) document.body.insertAdjacentHTML("afterbegin", `<div class="dn-barra" id="dn-barra"><div class="wrap"><div><b>Modo dono</b> <span>· as mudanças aparecem para os clientes em ~1 minuto</span></div><div style="display:flex;gap:8px"><button type="button" class="cheio" id="dn-nova">+ Adicionar peça</button><button type="button" id="dn-sair">Sair</button></div></div></div>`);
  $("dn-nova").onclick = () => formulario(null);
  $("dn-sair").onclick = () => { sai(); toast("Você saiu do modo dono."); };
  document.getElementById("looks").scrollIntoView({ behavior: "smooth" });
  const item = $("menu-dono"); item.querySelector("span").textContent = "Adicionar peça (modo dono)";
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
      <div class="dn-campo"><label for="dn-tam">Tamanhos</label><input id="dn-tam" maxlength="60" value="${esc(p?.tamanhos)}" placeholder="Ex.: P, M, G ou Único"></div>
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
    const b = e.target.querySelector("[type=submit]"); b.disabled = true; b.textContent = "Salvando…";
    try {
      const id = p ? p.id : "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const arquivos = [], campos = {
        nome, categoria: arrumaCategoria(catTxt, cats),
        cor: $("dn-cor").value.trim() || "", cor_hex: $("dn-cor").value.trim() ? $("dn-corhex").value : "",
        preco: pr, preco_antigo: an, tamanhos: $("dn-tam").value.trim(),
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

window.DONO = {
  abrir() { if (V.dono) return formulario(null); if (chave) return entra(); telaSenha(); }
};
})();
