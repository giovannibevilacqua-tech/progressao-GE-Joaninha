/* ===== Service worker (modo instalável): o próprio v2.js é registrado como service worker; nas páginas esse trecho não roda ===== */
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.window = self; // o resto do arquivo só define funções; nada aqui usa a tela
  // Guarda uma cópia dos arquivos do app para abrir mesmo sem internet.
  // Sempre tenta a internet primeiro (assim as atualizações chegam); só usa a cópia se estiver offline.
  const CACHE = 'joaninha-app-v2';
  const BASE = ['./', 'index.html', 'escoteira.html', 'tropa-senior.html', 'alcateia.html', 'cla-pioneiro.html', 'diretoria.html', 'Apoio/secao.css', 'visualizacao.html', 'formacao.html', 'Apoio/competencias.js', 'sw.js', 'Apoio/v2.js', 'Apoio/manifest.webmanifest'];

  self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => Promise.all(BASE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
  });
  self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
  });
  self.addEventListener('fetch', (e) => {
    const r = e.request;
    if (r.method !== 'GET') return;
    const u = new URL(r.url);
    if (u.origin !== location.origin) return; // Firebase e outros sites passam direto
    e.respondWith(
      fetch(r, { cache: 'no-cache' }).then((res) => { // 'no-cache': sempre confere se há versão nova (não usa a cópia temporária do navegador)
        if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); }
        return res;
      }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('index.html')))
    );
  });

}
// Seção aberta escondida dentro da Diretoria (só para ler os números do relatório): nada de pop-ups.
try {
  if (typeof document !== 'undefined' && window.parent !== window && /[?&]resumo=1/.test(location.search)) {
    window.alert = function () {};
    // modo só leitura: esta cópia da seção (escondida na Diretoria) NUNCA grava nada no banco
    // e não mexe no armazenamento do navegador (cópias locais, pendências, sessão): só o login pode renovar o token
    try {
      var _set = Storage.prototype.setItem, _rem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k, val) { if (k === 'chefeSessao') return _set.call(this, k, val); };
      Storage.prototype.removeItem = function () {};
    } catch (e) {}
    var _fetchOrig = window.fetch.bind(window);
    window.fetch = function (u, o) {
      var m = ((o && o.method) || (u && u.method) || 'GET').toUpperCase();
      if (m !== 'GET' && /firebaseio\.com/.test(String((u && u.url) || u))) return Promise.resolve(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }));
      return _fetchOrig(u, o);
    };
  }
} catch (e) {}

/* ---------- ícones dos ramos (SVG na cor do ramo; icoTxt = versão em texto para listas de seleção) ---------- */
(function () {
  var COR = { escoteira: '#2E8B57', senior: '#7B1E3A', cla: '#D32F2F', diretoria: '#1F5FBF' };
  var EMO = { alcateia: '🐺', escoteira: '⚜️', senior: '🧭', cla: '🦉' };
  var SVG = {
    escoteira: '<path d="M12 1.2c2.3 2.7 3.1 5.2 2.5 7.6-.4 1.6-1.4 2.8-2.5 3.8-1.1-1-2.1-2.2-2.5-3.8C8.9 6.4 9.7 3.9 12 1.2z"/><path d="M8.2 6.9C5.4 6.6 3 8.3 2.8 10.8c-.2 2.3 1.4 4 3.5 4.1 1.4.1 2.6-.5 3.4-1.5-1.7-.2-3-1-3.5-2.3-.5-1.4 0-2.7 1.4-3.5-.4-.4-.9-.7-1.4-.7z"/><path d="M15.8 6.9c2.8-.3 5.2 1.4 5.4 3.9.2 2.3-1.4 4-3.5 4.1-1.4.1-2.6-.5-3.4-1.5 1.7-.2 3-1 3.5-2.3.5-1.4 0-2.7-1.4-3.5.4-.4.9-.7 1.4-.7z"/><rect x="6.5" y="15.2" width="11" height="2.1" rx="1"/><path d="M9.3 17.6h5.4l1.3 5-4-2-4 2z"/>',
    senior: '<path d="M12 .8l2.2 9 8.8 2.2-8.8 2.2-2.2 9-2.2-9L1 12l8.8-2.2z"/><path transform="rotate(45 12 12) translate(12 12) scale(.6) translate(-12 -12)" opacity=".7" d="M12 .8l2.2 9 8.8 2.2-8.8 2.2-2.2 9-2.2-9L1 12l8.8-2.2z"/><circle cx="12" cy="12" r="2.2" fill="#fff" opacity=".85"/>',
    cla: '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 2.5v6.2a6.5 6.5 0 0 0 13 0V2.5"/><path d="M12 2.5v19"/></g>',
    diretoria: '<g fill="none"><g stroke="currentColor" stroke-width="3.4"><ellipse cx="12" cy="12" rx="9.4" ry="4.6"/><ellipse cx="12" cy="12" rx="9.4" ry="4.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.4" ry="4.6" transform="rotate(-60 12 12)"/></g><g stroke="#fff" stroke-width="1" opacity=".75"><ellipse cx="12" cy="12" rx="9.4" ry="4.6"/><ellipse cx="12" cy="12" rx="9.4" ry="4.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.4" ry="4.6" transform="rotate(-60 12 12)"/></g></g>'
  };
  window.icoRamo = function (id, px, cor) {
    if (EMO[id]) return EMO[id];
    if (!SVG[id]) return '';
    var t = (px || 1.15) + 'em';
    return '<svg class="ico-ramo" viewBox="0 0 24 24" width="' + t + '" height="' + t + '" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-.2em;color:' + (cor || COR[id]) + '">' + SVG[id] + '</svg>';
  };
  window.icoTxt = { alcateia: '🐺', escoteira: '⚜️', senior: '🧭', cla: '🦉', diretoria: '\uD83E\uDEA2' };
  window.icoCor = COR;
  // Listas de seleção: o menu nativo do navegador ficava ilegível (texto fora da caixa) com extensões de modo escuro.
  // No computador, o clique abre um menu próprio (cores fixas, texto sempre dentro da caixa); no celular continua o seletor nativo.
  if (typeof document !== 'undefined') {
    (function () {
      var st = document.createElement('style');
      st.textContent = '.cs-panel{position:fixed;z-index:100200;background:#fff;color:#222;border:1px solid #bbb;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.28);overflow-y:auto;overflow-x:hidden;padding:4px;box-sizing:border-box;font-family:inherit;}' +
        '.cs-grp{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#666;padding:8px 10px 4px;}' +
        '.cs-opt{display:block;width:100%;text-align:left;padding:9px 10px;border:none;border-radius:7px;background:transparent;color:#222;font:inherit;font-size:13px;line-height:1.3;white-space:normal;word-break:break-word;cursor:pointer;}' +
        '.cs-opt:hover,.cs-opt.cs-foco{background:#E6EEF9;}' +
        '.cs-opt.cs-sel{font-weight:800;background:#F1ECE4;}' +
        '.cs-opt.cs-sel::after{content:" ✓";}' +
        '.cs-opt[disabled]{opacity:.45;cursor:not-allowed;}';
      (document.head || document.documentElement).appendChild(st);
      var painel = null, alvo = null, itens = [], foco = -1;
      function fechar() { if (painel) { painel.remove(); painel = null; } alvo = null; itens = []; foco = -1; }
      function escolher(sel, op) {
        if (op.disabled) return;
        var mudou = sel.value !== op.value; sel.value = op.value; fechar();
        if (mudou) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
        try { sel.focus({ preventScroll: true }); } catch (e) {}
      }
      function marcarFoco(i) {
        if (!itens.length) return;
        foco = (i + itens.length) % itens.length;
        itens.forEach(function (b, k) { b.classList.toggle('cs-foco', k === foco); });
        itens[foco].scrollIntoView({ block: 'nearest' });
      }
      function abrir(sel) {
        fechar(); alvo = sel;
        var cs = getComputedStyle(sel), r = sel.getBoundingClientRect();
        painel = document.createElement('div'); painel.className = 'cs-panel'; painel.setAttribute('role', 'listbox');
        painel.style.fontFamily = cs.fontFamily;
        Array.prototype.forEach.call(sel.children, function (n) {
          function add(op) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'cs-opt' + (op.selected ? ' cs-sel' : ''); b.textContent = op.textContent || ' ';
            if (op.disabled) b.disabled = true;
            b.addEventListener('mousedown', function (e) { e.preventDefault(); });
            b.addEventListener('click', function (e) { e.stopPropagation(); escolher(sel, op); });
            painel.appendChild(b); itens.push(b);
          }
          if (n.tagName === 'OPTGROUP') { var g = document.createElement('div'); g.className = 'cs-grp'; g.textContent = n.label; painel.appendChild(g); Array.prototype.forEach.call(n.children, add); }
          else if (n.tagName === 'OPTION') add(n);
        });
        document.body.appendChild(painel);
        var largura = Math.max(r.width, 180), vh = window.innerHeight, abaixo = vh - r.bottom - 8, acima = r.top - 8;
        var h = Math.min(painel.scrollHeight + 2, 340);
        var emCima = abaixo < Math.min(h, 200) && acima > abaixo;
        painel.style.width = Math.min(largura, window.innerWidth - 16) + 'px';
        painel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - Math.min(largura, window.innerWidth - 16) - 8)) + 'px';
        painel.style.maxHeight = Math.max(120, Math.min(340, emCima ? acima : abaixo)) + 'px';
        if (emCima) painel.style.bottom = (vh - r.top + 2) + 'px'; else painel.style.top = (r.bottom + 2) + 'px';
        var i = 0; Array.prototype.forEach.call(sel.options, function (op, k) { if (op.selected) i = k; });
        var sele = painel.querySelector('.cs-sel'); if (sele) sele.scrollIntoView({ block: 'nearest' });
        foco = itens.indexOf(sele);
      }
      document.addEventListener('pointerdown', function (e) {
        var t = e.target;
        if (painel && painel.contains(t)) return;
        var sel = t && t.closest ? t.closest('select') : null;
        if (sel && e.pointerType !== 'touch' && !sel.disabled && !sel.multiple && !(sel.size > 1)) { e.preventDefault(); if (alvo === sel) fechar(); else abrir(sel); return; }
        fechar();
      }, true);
      document.addEventListener('keydown', function (e) {
        if (painel) {
          if (e.key === 'Escape') { e.preventDefault(); fechar(); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); marcarFoco(foco + 1); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); marcarFoco(foco - 1); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var op = alvo && alvo.options[0] ? null : null; if (foco >= 0 && itens[foco]) itens[foco].click(); }
          return;
        }
        var t = e.target;
        if (t && t.tagName === 'SELECT' && !t.multiple && !(t.size > 1) && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.altKey !== undefined) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') return; e.preventDefault(); abrir(t); }
      }, true);
      window.addEventListener('resize', fechar);
      window.addEventListener('scroll', function (e) { if (painel && !(e.target && e.target.nodeType === 1 && painel.contains(e.target))) fechar(); }, true);
    })();
  }
  if (typeof document !== 'undefined') {
    var preencher = function () { Array.prototype.forEach.call(document.querySelectorAll('[data-ico]'), function (e) { if (!e.firstChild) e.innerHTML = window.icoRamo(e.getAttribute('data-ico')); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preencher); else preencher();
  }
})();

/* ============================================================
   v2-config.js — configuração única da migração (Firebase v2)
   Edite SÓ este arquivo quando o tutorial pedir.
   ============================================================ */
window.V2_CONFIG = {
  // Banco de dados (os mesmos valores que já existem nos seus apps)
  DB_URL: "https://joaninha-progressao-default-rtdb.firebaseio.com",
  API_KEY: "AIzaSyB50r7SU6qU_dwq03v_oQksLi1bAxbU614",

  // Pasta nova do banco onde os dados migrados ficam (o app antigo NÃO usa).
  RAIZ: "v2",

  // Nomes das páginas: "-v2" durante o teste; "" quando você for oficializar.
  SUFIXO: "",

  // true = mostra a faixa laranja "VERSÃO DE TESTE". Mude para false ao oficializar.
  MODO_TESTE: false,

  // Listas de objetos que têm "id" próprio: viram nós pelo id (e não pela posição).
  ID_ARRAYS: {
    escoteira: ["eventos", "extraJovens", "patrulhas"],
    senior: ["PATRULHAS_SR"]
  },

  LIMITE_ANEXO_MB: 3,

  // Mude este texto quando publicar uma versão nova: força o navegador a baixar de novo a página da Sênior.
  VERSAO: "2026-12-22b"
};

/* ============================================================
   v2-core.js — motor da migração
   - converte  "objeto grande"  <->  nós reais do Firebase
   - salva SÓ o que mudou (nada de regravar tudo)
   - sincronização em tempo real (EventSource)
   - anexos em /v2/anexos (sem precisar do Storage pago)
   ============================================================ */
(function (root) {
  'use strict';
  var CFG = root.V2_CONFIG || {};
  var VAZIO_ARR = '$$[]', VAZIO_OBJ = '$$obj';

  /* ---------- chaves seguras ---------- */
  function escCodes(k) {
    k = String(k);
    if (k === '') return '!_';
    return k.replace(/[!.$#\[\]\/\u0000-\u001f\u007f]/g, function (c) {
      return '!' + ('0' + c.charCodeAt(0).toString(16)).slice(-2);
    });
  }
  function escKey(k) {
    var r = escCodes(k);
    // chaves só com dígitos virariam "lista" no Firebase; chaves i0000 colidiriam com nossas listas
    if (/^(\d+|i\d{4,})$/.test(r)) r = '!k' + r;
    return r;
  }
  function unescKey(k) {
    if (k === '!_') return '';
    if (k.indexOf('!k') === 0) k = k.slice(2);
    return k.replace(/!([0-9a-f]{2})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); });
  }

  /* ---------- objeto -> árvore ---------- */
  function enc(v) {
    if (v === null || v === undefined) return undefined;
    if (Array.isArray(v)) {
      var o = {}, n = 0;
      v.forEach(function (x, i) {
        var e = enc(x);
        if (e !== undefined) { o['i' + String(i).padStart(4, '0')] = e; n++; }
      });
      return n ? o : VAZIO_ARR;
    }
    switch (typeof v) {
      case 'object':
        var r = {}, c = 0;
        Object.keys(v).forEach(function (k) {
          var e = enc(v[k]);
          if (e !== undefined) { r[escKey(k)] = e; c++; }
        });
        return c ? r : VAZIO_OBJ;
      case 'number': return isFinite(v) ? v : undefined;
      case 'boolean': case 'string': return v;
      default: return undefined;
    }
  }
  function podePorId(arr) {
    var vistos = {};
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it || typeof it !== 'object' || Array.isArray(it) || it.id === undefined || it.id === null || it.id === '') return false;
      var k = String(it.id);
      if (vistos[k]) return false;
      vistos[k] = 1;
    }
    return arr.length > 0;
  }
  function encPorId(arr) {
    var o = {};
    arr.forEach(function (it, i) {
      var c = {}; Object.keys(it).forEach(function (k) { c[k] = it[k]; });
      c._o = i;
      o['k_' + escCodes(String(it.id))] = enc(c);
    });
    return o;
  }
  function encDados(dados, ids) {
    var out = {};
    Object.keys(dados || {}).forEach(function (k) {
      var v = dados[k], e;
      if (ids && ids.indexOf(k) >= 0 && Array.isArray(v) && podePorId(v)) e = encPorId(v);
      else e = enc(v);
      if (e !== undefined) out[escKey(k)] = e;
    });
    return out;
  }

  /* ---------- árvore -> objeto ---------- */
  function dec(v) {
    if (v === VAZIO_ARR) return [];
    if (v === VAZIO_OBJ) return {};
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
      var ks = Object.keys(v);
      if (ks.length && ks.every(function (k) { return /^i\d{4,}$/.test(k); })) {
        var max = -1;
        ks.forEach(function (k) { max = Math.max(max, parseInt(k.slice(1), 10)); });
        var a = new Array(max + 1).fill(null);
        ks.forEach(function (k) { a[parseInt(k.slice(1), 10)] = dec(v[k]); });
        return a;
      }
      var o = {};
      ks.forEach(function (k) { o[unescKey(k)] = dec(v[k]); });
      return o;
    }
    return v;
  }
  function decCampo(nome, v, ids) {
    if (ids && ids.indexOf(nome) >= 0 && v && typeof v === 'object' && !Array.isArray(v)) {
      var ks = Object.keys(v);
      if (ks.length && ks.every(function (k) { return k.indexOf('k_') === 0; })) {
        var itens = ks.map(function (k) { return dec(v[k]); });
        itens.sort(function (a, b) { return (a._o === undefined ? 1e9 : a._o) - (b._o === undefined ? 1e9 : b._o); });
        itens.forEach(function (x) { delete x._o; });
        return itens;
      }
    }
    return dec(v);
  }
  function decDados(tree, ids) {
    var o = {};
    Object.keys(tree || {}).forEach(function (k) { var n = unescKey(k); o[n] = decCampo(n, tree[k], ids); });
    return o;
  }

  /* ---------- comparação ---------- */
  function flatten(t, p, out) {
    out = out || {};
    if (t && typeof t === 'object') {
      Object.keys(t).forEach(function (k) { flatten(t[k], p ? p + '/' + k : k, out); });
    } else if (t !== undefined && p) out[p] = t;
    return out;
  }
  function diff(base, novo) {
    var sets = {}, dels = {}, ns = 0, nd = 0, antes = {};
    Object.keys(novo).forEach(function (k) { if (!(k in base) || base[k] !== novo[k]) { sets[k] = novo[k]; antes[k] = (k in base) ? base[k] : null; ns++; } });
    Object.keys(base).forEach(function (k) { if (!(k in novo)) { dels[k] = null; antes[k] = base[k]; nd++; } });
    return { sets: sets, dels: dels, nSets: ns, nDels: nd, antes: antes };
  }
  function iguaisFlat(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) if (!(ka[i] in b) || a[ka[i]] !== b[ka[i]]) return false;
    return true;
  }
  // forma "canônica" p/ conferir se nada se perdeu (ignora null e vazios de ponta)
  function canon(v) {
    if (Array.isArray(v)) {
      var a = v.map(canon);
      while (a.length && (a[a.length - 1] === null || a[a.length - 1] === undefined)) a.pop();
      return a;
    }
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).sort().forEach(function (k) {
        var c = canon(v[k]);
        if (c !== null && c !== undefined) o[k] = c;
      });
      return o;
    }
    if (typeof v === 'number' && !isFinite(v)) return null;
    return v === undefined ? null : v;
  }
  function canonStr(v) { return JSON.stringify(canon(v)); }

  /* ---------- cópia local da árvore ---------- */
  function setAt(rootObj, parts, data) {
    if (!parts.length) return data === undefined ? null : data;
    var r = (rootObj && typeof rootObj === 'object') ? rootObj : {};
    var cur = r;
    for (var i = 0; i < parts.length - 1; i++) {
      var p = parts[i];
      if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
      cur = cur[p];
    }
    var last = parts[parts.length - 1];
    if (data === null || data === undefined) delete cur[last]; else cur[last] = data;
    return r;
  }
  function podar(o) {
    if (!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v && typeof v === 'object') { podar(v); if (!Object.keys(v).length) delete o[k]; }
    });
  }
  function aplicarMulti(tree, mapa) { // simula o PATCH do Firebase (usado nos testes)
    Object.keys(mapa).forEach(function (p) { tree = setAt(tree, p.split('/'), mapa[p]); });
    podar(tree);
    return tree;
  }

  /* ---------- autenticação (cada app informa como obter o token) ---------- */
  var auth = { getToken: function () { return null; }, renovar: null };
  function configurarAuth(a) { if (a.getToken) auth.getToken = a.getToken; if (a.renovar) auth.renovar = a.renovar; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function fetchTimeout(url, opt, ms) {
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, ms) : null;
    opt = opt || {}; if (ctl) opt.signal = ctl.signal;
    return fetch(url, opt).finally(function () { if (t) clearTimeout(t); });
  }

  /* ---------- store (banco em tempo real) ---------- */
  function criarStore(o) {
    var ids = (CFG.ID_ARRAYS || {})[o.node] || [];
    var raiz = CFG.DB_URL + '/' + CFG.RAIZ + '/' + o.node;
    var cache = null, baseFlat = {}, carregou = false, bloqueado = false, timerCache = null, offline = false, sincronizando = false, timerSinc = null;
    var es = null, fila = Promise.resolve(), salvando = 0, sujo = false, timerAp = null, timerRetry = null, fechado = false;

    function token() { return (o.getToken ? o.getToken() : null) || auth.getToken(); }
    function renovar() { return o.renovarToken ? o.renovarToken() : (auth.renovar ? auth.renovar() : Promise.resolve()); }
    function url(sub) {
      var t = token();
      return raiz + (sub || '') + '.json' + (t ? '?auth=' + encodeURIComponent(t) : '');
    }
    function guardarCache() {
      clearTimeout(timerCache);
      timerCache = setTimeout(function () { try { localStorage.setItem('v2cache_' + o.node, JSON.stringify(cache)); } catch (e) {} }, 3000);
    }
    function lerCache() {
      var dados = cache ? decDados(cache, ids) : null;
      baseFlat = cache ? flatten(encDados(dados, ids)) : {};
      return dados;
    }

    async function carregar() {
      var ultimo;
      for (var i = 1; i <= 3; i++) {
        try {
          var r = await fetchTimeout(url(''), {}, 15000);
          if (r.status === 401 || r.status === 403) { try { await renovar(); } catch (e) {} throw new Error('HTTP ' + r.status); }
          if (!r.ok) throw new Error('HTTP ' + r.status);
          cache = await r.json();
          if (cache && typeof cache !== 'object') cache = null;
          carregou = true;
          try { localStorage.setItem('v2cache_' + o.node, JSON.stringify(cache)); } catch (e) {}
          return lerCache();
        } catch (e) { ultimo = e; await sleep(1200 * i); }
      }
      // o banco respondeu, mas recusou a sessão (não é falta de internet): pede para entrar de novo
      if (ultimo && /^HTTP (401|403)/.test(String(ultimo.message)) && o.onSessaoInvalida) {
        bloqueado = true;
        o.onSessaoInvalida(String(ultimo.message));
        throw ultimo;
      }
      // sem conexão: abre a última cópia guardada neste aparelho e deixa editar; as mudanças ficam guardadas aqui
      // (como pendência) e são enviadas quando o sinal voltar
      try {
        var guardado = localStorage.getItem('v2cache_' + o.node);
        if (guardado) {
          cache = JSON.parse(guardado);
          if (cache && typeof cache === 'object') {
            offline = true; carregou = true; bloqueado = false;
            var dOff = lerCache();
            // se já havia pendência guardada de uma sessão anterior, ela volta para a tela
            var pOff = lerPend();
            if (pOff) {
              Object.keys(pOff.dels || {}).forEach(function (k) { cache = setAt(cache, k.split('/'), null); });
              Object.keys(pOff.sets || {}).forEach(function (k) { cache = setAt(cache, k.split('/'), pOff.sets[k]); });
              dOff = cache ? decDados(cache, ids) : null;
              cache = JSON.parse(guardado); // a base continua sendo a cópia original
            }
            clearInterval(timerSinc); timerSinc = setInterval(sincronizar, 20000);
            var motivo = String((ultimo && ultimo.message) || ultimo || 'sem resposta do banco');
            if (o.onModoOffline) o.onModoOffline(motivo); else if (o.onModoLeitura) o.onModoLeitura();
            return dOff;
          }
        }
      } catch (e) {}
      bloqueado = true;
      throw ultimo;
    }

    /* ---- pendências (mudanças que não chegaram ao banco) ---- */
    function chavePend() { return 'v2pend_' + o.node; }
    function lerPend() { try { var t = localStorage.getItem(chavePend()); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
    function limparPend() { try { localStorage.removeItem(chavePend()); } catch (e) {} }
    function guardarPend(d) {
      var base = {};
      Object.keys(d.sets).concat(Object.keys(d.dels)).forEach(function (k) { base[k] = (k in baseFlat) ? baseFlat[k] : null; });
      try { localStorage.setItem(chavePend(), JSON.stringify({ em: new Date().toISOString(), sets: d.sets, dels: d.dels, base: base })); } catch (e) {}
    }
    // envia as pendências ao banco, trocando só os caminhos que mudaram (o que outras pessoas mexeram em outros pontos é preservado)
    async function enviarPend() {
      var p = lerPend();
      if (!p) return null;
      var remoto = cache ? flatten(cache) : {};
      var conflitos = 0;
      Object.keys(p.sets).concat(Object.keys(p.dels)).forEach(function (k) {
        var b = p.base[k] === null ? undefined : p.base[k], r = remoto[k], m = (k in p.sets) ? p.sets[k] : undefined;
        if (r !== b && r !== m) conflitos++;
      });
      var n = Object.keys(p.sets).length + Object.keys(p.dels).length;
      if (n) {
        if (Object.keys(p.dels).length) await enviar(p.dels);
        if (Object.keys(p.sets).length) await enviar(p.sets);
      }
      limparPend();
      return { n: n, conflitos: conflitos };
    }
    async function sincronizar() {
      if (sincronizando || fechado) return false;
      if (!offline && !lerPend()) return false;
      sincronizando = true;
      try {
        var r = await fetchTimeout(url(''), {}, 8000);
        if (r.status === 401 || r.status === 403) { try { await renovar(); } catch (e) {} r = await fetchTimeout(url(''), {}, 8000); }
        if (!r.ok) return false;
        cache = await r.json();
        if (cache && typeof cache !== 'object') cache = null;
        var res = await enviarPend();
        clearInterval(timerSinc);
        if (o.onSincronizado) o.onSincronizado(res || { n: 0, conflitos: 0 }, true);
        return true;
      } catch (e) { return false; }
      finally { sincronizando = false; }
    }

    function aplicarRemoto() {
      if (fechado) return;
      if (salvando > 0) { sujo = true; return; }
      if (o.temPendente && o.temPendente()) { sujo = true; clearTimeout(timerRetry); timerRetry = setTimeout(aplicarRemoto, 1500); return; }
      sujo = false;
      var dados = cache ? decDados(cache, ids) : null;
      var novoFlat = cache ? flatten(encDados(dados, ids)) : {};
      if (iguaisFlat(novoFlat, baseFlat)) return; // nada mudou de verdade (eco do próprio salvamento)
      baseFlat = novoFlat;
      if (o.onDados) o.onDados(dados, false);
    }
    function agendar() { clearTimeout(timerAp); timerAp = setTimeout(aplicarRemoto, 40); guardarCache(); }

    function receber(path, data, ehPatch) {
      var partes = (path || '/').split('/').filter(Boolean);
      if (ehPatch) {
        Object.keys(data || {}).forEach(function (k) {
          cache = setAt(cache, partes.concat(k.split('/').filter(Boolean)), data[k]);
        });
      } else {
        cache = setAt(cache, partes, data);
      }
      podar(cache);
      if (cache && typeof cache === 'object' && !Object.keys(cache).length) cache = null;
      agendar();
    }

    function abrirStream() {
      if (fechado || typeof EventSource === 'undefined') return;
      try { if (es) es.close(); } catch (e) {}
      try { es = new EventSource(url('')); } catch (e) { es = null; return; }
      es.addEventListener('put', function (e) { try { var m = JSON.parse(e.data); receber(m.path, m.data, false); } catch (err) { console.error(err); } });
      es.addEventListener('patch', function (e) { try { var m = JSON.parse(e.data); receber(m.path, m.data, true); } catch (err) { console.error(err); } });
      es.addEventListener('auth_revoked', function () { reabrir(); });
      es.addEventListener('cancel', function () { reabrir(); });
      es.onerror = function () { if (es && es.readyState === 2) reabrir(); };
    }
    async function reabrir() {
      try { if (es) es.close(); } catch (e) {}
      await sleep(3000);
      try { await renovar(); } catch (e) {}
      abrirStream();
    }

    async function iniciar() {
      var dados = null;
      try { dados = await carregar(); }
      catch (e) { console.error('Não consegui carregar:', e); if (o.onErroCarga) o.onErroCarga(e); }
      // online de novo e sobrou algo que não tinha sido enviado (ex.: a pessoa fechou o app sem sinal): envia agora
      if (!offline && !bloqueado && lerPend()) {
        try {
          var res = await enviarPend();
          if (res) { dados = await carregar(); if (o.onSincronizado) o.onSincronizado(res, false); }
        } catch (e) { console.error('Pendências não enviadas:', e); }
      }
      if (o.onDados) o.onDados(dados, true);
      if (o.stream && !bloqueado && !offline) abrirStream();
    }

    async function enviar(mapa) {
      var chaves = Object.keys(mapa);
      for (var i = 0; i < chaves.length; i += 1500) {
        var parte = {};
        chaves.slice(i, i + 1500).forEach(function (k) { parte[k] = mapa[k]; });
        var r = await fetch(url(''), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parte) });
        if (!r.ok) {
          if (r.status === 401 || r.status === 403) { try { await renovar(); } catch (e) {} }
          throw new Error('HTTP ' + r.status);
        }
      }
    }
    async function salvarInterno(dados) {
      if (bloqueado || !carregou) throw new Error('Salvamento bloqueado: os dados não foram carregados com sucesso.');
      var novo = flatten(encDados(dados, ids));
      var d = diff(baseFlat, novo);
      if (!d.nSets && !d.nDels) { limparPend(); return { sets: 0, dels: 0 }; }
      if (offline) { guardarPend(d); return { sets: d.nSets, dels: d.nDels, offline: true }; }
      var ultimo;
      for (var t = 1; t <= 3; t++) {
        try {
          if (d.nDels) await enviar(d.dels);   // primeiro apaga, depois grava (evita caminhos sobrepostos)
          if (d.nSets) await enviar(d.sets);
          baseFlat = novo;
          limparPend();
          if (o.onSalvo) { try { o.onSalvo(d); } catch (e) {} }
          return { sets: d.nSets, dels: d.nDels };
        } catch (e) { ultimo = e; if (t < 3) await sleep(800); }
      }
      guardarPend(d); // a conexão caiu: guarda aqui para não perder, mesmo se a página for fechada
      throw ultimo;
    }
    function salvar(dados) {
      salvando++;
      var p = fila.then(function () { return salvarInterno(dados); });
      fila = p.catch(function () {});
      return p.finally(function () {
        salvando--;
        if (!salvando && sujo) setTimeout(aplicarRemoto, 0);
      });
    }

    return {
      iniciar: iniciar, carregar: carregar, salvar: salvar, sincronizar: sincronizar,
      get offline() { return offline; },
      get temPendencia() { return !!lerPend(); },
      fechar: function () { fechado = true; try { if (es) es.close(); } catch (e) {} },
      get bloqueado() { return bloqueado; },
      get carregado() { return carregou; },
      _debug: { get cache() { return cache; }, get base() { return baseFlat; } }
    };
  }

  /* ---------- Anexos (ficam no próprio banco, em /v2/anexos/<id>, fora dos dados principais) ---------- */
  function urlAnexoDb(chave) {
    var t = auth.getToken();
    return CFG.DB_URL + '/' + CFG.RAIZ + '/anexos' + (chave ? '/' + chave : '') + '.json' + (t ? '?auth=' + encodeURIComponent(t) : '');
  }
  function nomeSeguro(n) {
    return String(n || 'arquivo').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.\-]+/g, '_').slice(0, 80) || 'arquivo';
  }
  function chaveSegura(s) { return String(s).split('/').map(nomeSeguro).join('_').replace(/\./g, '-').slice(0, 150); }
  async function gravarAnexo(chave, b64) {
    for (var t = 0; t < 2; t++) {
      var r = await fetch(urlAnexoDb(chave), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: b64 }) });
      if (r.status === 401 || r.status === 403) {
        if (t === 0 && auth.renovar) { try { await auth.renovar(); } catch (e) {} continue; }
        throw new Error('O banco recusou o anexo (HTTP ' + r.status + '). Confira as regras e se você está logada.');
      }
      if (!r.ok) throw new Error('Falha ao gravar o anexo (HTTP ' + r.status + ')');
      return chave;
    }
  }
  function lerArquivoB64(file) {
    return new Promise(function (ok, erro) {
      var fr = new FileReader();
      fr.onload = function (e) { ok(String(e.target.result).split(',')[1]); };
      fr.onerror = function () { erro(new Error('Erro ao ler o arquivo.')); };
      fr.readAsDataURL(file);
    });
  }
  async function subirAnexo(file, pasta) {
    var max = (CFG.LIMITE_ANEXO_MB || 3) * 1024 * 1024;
    if (file.size > max) throw new Error('Arquivo muito grande! Limite máximo: ' + (CFG.LIMITE_ANEXO_MB || 3) + 'MB');
    var chave = chaveSegura(pasta) + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    await gravarAnexo(chave, await lerArquivoB64(file));
    return { name: file.name, type: file.type || 'application/octet-stream', size: file.size, ref: chave };
  }
  function ehAnexoInline(o) {
    return o && typeof o === 'object' && !Array.isArray(o) && typeof o.data === 'string' && o.data.length > 100 && typeof o.name === 'string' && !o.ref;
  }
  // Procura anexos antigos (base64 dentro dos dados) e move para /v2/anexos. Troca no lugar.
  async function garantirAnexos(obj, pasta, aoSubir) {
    var achados = [];
    (function andar(v, caminho) {
      if (!v || typeof v !== 'object') return;
      if (ehAnexoInline(v)) { achados.push([v, caminho]); return; }
      Object.keys(v).forEach(function (k) { andar(v[k], caminho + '/' + k); });
    })(obj, '');
    var n = 0;
    for (var i = 0; i < achados.length; i++) {
      var att = achados[i][0];
      var chave = chaveSegura(pasta + achados[i][1] + '_' + att.name);
      await gravarAnexo(chave, att.data);
      delete att.data; att.ref = chave; n++;
      if (aoSubir) aoSubir(n, achados.length, att);
    }
    return n;
  }
  async function removerAnexo(att) {
    if (!att || !att.ref) return;
    try { await fetch(urlAnexoDb(att.ref), { method: 'DELETE' }); } catch (e) {}
  }
  // Abre o arquivo numa aba nova (PDF e imagem aparecem direto no navegador; o que o navegador
  // não sabe mostrar é baixado). De lá dá para salvar, se quiser.
  async function baixarAnexo(att) {
    if (!att) return;
    var aba = null;
    try { aba = window.open('', '_blank'); } catch (e) {}
    if (aba) { try { aba.document.write('<p style="font:14px sans-serif;padding:20px">Abrindo ' + String(att.name || 'arquivo').replace(/[<&]/g, '') + '…</p>'); } catch (e) {} }
    try {
      var b64;
      if (att.ref) {
        var r = await fetch(urlAnexoDb(att.ref + '/data'));
        if (!r.ok) throw new Error('HTTP ' + r.status);
        b64 = await r.json();
        if (!b64) throw new Error('arquivo não encontrado');
      } else if (att.data) b64 = att.data;
      else throw new Error('anexo sem conteúdo');
      var href = URL.createObjectURL(b64ParaBlob(b64, att.type));
      if (aba) aba.location.href = href;
      else {
        var a = document.createElement('a'); a.href = href; a.target = '_blank'; a.download = att.name || 'arquivo';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
      setTimeout(function () { URL.revokeObjectURL(href); }, 10 * 60 * 1000);
    } catch (e) {
      if (aba) aba.close();
      alert('Não consegui abrir o arquivo: ' + e.message);
    }
  }
  function b64ParaBlob(b64, tipo) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: tipo || 'application/octet-stream' });
  }

  /* ---------- pequenos avisos na tela ---------- */
  function aviso(texto) {
    if (typeof document === 'undefined') return function () {};
    var el = document.getElementById('v2Aviso');
    if (!el) {
      el = document.createElement('div'); el.id = 'v2Aviso';
      el.style.cssText = 'position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:100000;background:#222;color:#fff;font:700 12px sans-serif;padding:8px 16px;border-radius:20px;box-shadow:0 2px 10px rgba(0,0,0,.3)';
      document.body.appendChild(el);
    }
    el.textContent = texto; el.style.display = 'block';
    return function () { el.style.display = 'none'; };
  }
  async function comEspera(promessa, texto) {
    var fim = aviso(texto || 'Enviando arquivo…');
    try { return await promessa; } finally { fim(); }
  }
  function pagina(nome, query) { return nome + (CFG.SUFIXO || '') + '.html?' + (query ? query + '&' : '') + 'v=' + encodeURIComponent(CFG.VERSAO || ''); }

  function bannerTeste() {
    if (typeof document === 'undefined' || !CFG.MODO_TESTE) return;
    try { if (window.top !== window) return; } catch (e) { return; }
    var b = document.createElement('div');
    b.textContent = '🧪 VERSÃO DE TESTE (v2) — os dados daqui NÃO são os do app oficial';
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#C2410C;color:#fff;text-align:center;font:700 10px sans-serif;padding:2px;pointer-events:none;letter-spacing:.3px';
    document.body.appendChild(b);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bannerTeste); else bannerTeste();
  }

  /* ---------- snapshots de segurança (guarda os 2 mais recentes) ---------- */
  function urlV2(sub, q) {
    var t = auth.getToken(), qs = [];
    if (t) qs.push('auth=' + encodeURIComponent(t));
    if (q) qs.push(q);
    return CFG.DB_URL + '/' + CFG.RAIZ + '/' + sub + '.json' + (qs.length ? '?' + qs.join('&') : '');
  }
  async function snapshot(tropa, dados, motivo, por) {
    var ids = (CFG.ID_ARRAYS || {})[tropa] || [];
    var id = 's' + Date.now();
    var corpo = { meta: { em: new Date().toISOString(), motivo: motivo || '', por: String(por || '') }, dados: encDados(dados, ids) };
    var r = await fetch(urlV2('snapshots/' + tropa + '/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    if (!r.ok) throw new Error('snapshot HTTP ' + r.status);
    try {
      var l = await fetch(urlV2('snapshots/' + tropa, 'shallow=true'));
      var ks = Object.keys((await l.json()) || {}).sort();
      var apagar = ks.slice(0, Math.max(0, ks.length - 2));
      for (var i = 0; i < apagar.length; i++) await fetch(urlV2('snapshots/' + tropa + '/' + apagar[i]), { method: 'DELETE' });
    } catch (e) {}
    return id;
  }
  async function listarSnapshots(tropa) {
    var r = await fetch(urlV2('snapshots/' + tropa, 'shallow=true'));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var ks = Object.keys((await r.json()) || {}).sort().reverse();
    var out = [];
    for (var i = 0; i < ks.length; i++) {
      var m = await (await fetch(urlV2('snapshots/' + tropa + '/' + ks[i] + '/meta'))).json();
      out.push({ id: ks[i], em: m && m.em, motivo: m && m.motivo, por: m && m.por });
    }
    return out;
  }
  async function lerSnapshot(tropa, id) {
    var ids = (CFG.ID_ARRAYS || {})[tropa] || [];
    var r = await fetch(urlV2('snapshots/' + tropa + '/' + id + '/dados'));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var tree = await r.json();
    if (!tree) throw new Error('Snapshot vazio');
    return decDados(tree, ids);
  }
  // Pede um snapshot antes de uma ação destrutiva. Devolve false se der erro e a pessoa preferir cancelar.
  async function protegerAntes(tropa, dados, motivo, por) {
    try { await snapshot(tropa, dados, motivo, por); return true; }
    catch (e) {
      console.error('Snapshot falhou:', e);
      return confirm('Não consegui criar a cópia de segurança (snapshot) antes desta ação.\n\nContinuar mesmo assim?');
    }
  }

  /* ---------- leitura pública: busca só os campos liberados, sem login ---------- */
  async function lerCamposPublicos(node, campos) {
    var ids = (CFG.ID_ARRAYS || {})[node] || [], dados = {};
    await Promise.all(campos.map(async function (c) {
      var r = await fetchTimeout(CFG.DB_URL + '/' + CFG.RAIZ + '/' + node + '/' + c + '.json', {}, 15000);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var v = await r.json();
      if (v !== null) dados[c] = decCampo(c, v, ids);
    }));
    return dados;
  }

  /* ---------- dados importados do Paxtu (área privada: /v2/paxtu/<ramo>/<id do jovem>) ---------- */
  var paxtuCache = {};
  async function paxtuLer(ramo, forcar) {
    var c = paxtuCache[ramo];
    if (!forcar && c && Date.now() - c.em < 60000) return c.dados;
    var r = await fetch(urlV2('paxtu/' + ramo));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var d = (await r.json()) || {};
    delete d._atualizadoEm;
    paxtuCache[ramo] = { em: Date.now(), dados: d };
    return d;
  }
  async function paxtuTestar(ramo) {
    var r = await fetch(urlV2('paxtu/' + ramo), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ _atualizadoEm: new Date().toISOString() }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
  }
  async function paxtuGravar(ramo, mapa) {
    var r = await fetch(urlV2('paxtu/' + ramo), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mapa) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    delete paxtuCache[ramo];
  }
  function paxtuData(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : 'sem data'; }
  function paxtuHtml(d) {
    var esp = d.especialidades || [], prog = (d.progressao || []).slice().sort(function (a, b) { return String(a.data).localeCompare(String(b.data)); }), conq = d.conquistas || [];
    var lista = function (l, nivel) { return l.map(function (e) { return '<li>' + escHtml(e.nome) + (nivel && e.nivel ? ' · nível ' + escHtml(e.nivel) : '') + ' <span style="color:#777">(' + paxtuData(e.data) + ')</span></li>'; }).join(''); };
    var bloco = function (t, l, nivel) { return l.length ? '<div style="font-weight:800;margin:8px 0 3px;">' + t + ' (' + l.length + ')</div><ul style="margin:0;padding-left:17px;line-height:1.45;">' + lista(l, nivel) + '</ul>' : ''; };
    return '<details style="margin-top:9px;background:#fff;border:1px solid #E0D8D0;border-radius:8px;padding:8px 10px;font-size:11px;color:#1A1A1A;text-align:left;"><summary style="cursor:pointer;font-weight:800;">📋 Dados do Paxtu · ' + esp.length + ' especialidades</summary><div style="margin-top:6px;">Registro ' + escHtml(d.registro || '—') + (d.importadoEm ? ' · importado em ' + paxtuData(String(d.importadoEm).slice(0, 10)) : '') + '</div>' + bloco('Progressão', prog) + bloco('Especialidades', esp, true) + bloco('Conquistas', conq) + '</details>';
  }
  async function paxtuPreencher(ramo, raiz) {
    if (!auth.getToken()) return;
    var alvos = (raiz || document).querySelectorAll('[data-paxtu]');
    if (!alvos.length) return;
    try {
      var d = await paxtuLer(ramo);
      alvos.forEach(function (el) { var x = d[el.getAttribute('data-paxtu')]; el.innerHTML = x ? paxtuHtml(x) : ''; });
    } catch (e) {}
  }

  /* ---------- histórico de alterações ---------- */
  var ROTULOS = {
    S: 'Progressão', PRESENCA: 'Presença', eventos: 'Calendário', ciclo: 'Ciclo de programa', cicloInfo: 'Ciclo de programa',
    cicloDestaque: 'Ciclo de programa', patrulhas: 'Patrulhas', patrulhaDe: 'Patrulhas', cargoDe: 'Cargos', observacoes: 'Observações',
    datasNascimento: 'Datas de nascimento', justificativas: 'Justificativas', JUSTIFICATIVAS_SR: 'Justificativas', nomesBase: 'Nomes',
    extraJovens: 'Jovens', excluidos: 'Jovens', arquivados: 'Jovens', JOVENS: 'Jovens', JNOMES: 'Jovens', JCORES: 'Jovens', YOUTH_DATA: 'Jovens',
    lisOuroDe: 'Lis de Ouro', conversarCom: 'Conversar com', pontuacao: 'Pontuação', PONTUACAO_SR: 'Pontuação', EP_DATA: 'Especialidades', CAL_EXTRAS: 'Calendário', CAL_2S26: 'Calendário',
    CAL_1S27: 'Calendário', METAS_SR: 'Metas', CICLO_BLOCOS_SR: 'Ciclo de programa', PATRULHAS_SR: 'Patrulhas', PATRULHA_DE_SR: 'Patrulhas',
    SEMESTRES_SR: 'Semestres', semAbertoSr: 'Semestres', CICLO_SEM: 'Ciclo', cicloAbertos: 'Ciclo'
  };
  // nomeDe(segmento) devolve o nome do jovem se o segmento for o ID de um jovem
  function resumirDiff(d, nomeDe) {
    var grupos = {}, ordem = [];
    function add(chave, apagou) {
      var seg = chave.split('/').map(unescKey);
      var rot = ROTULOS[seg[0]] || seg[0];
      var g = grupos[rot];
      if (!g) { g = grupos[rot] = { n: 0, nomes: [] }; ordem.push(rot); }
      g.n++;
      seg.forEach(function (s) {
        var nm = nomeDe ? nomeDe(s) : null;
        if (nm && g.nomes.indexOf(nm) < 0) g.nomes.push(nm);
      });
    }
    Object.keys(d.sets || {}).forEach(function (k) { add(k, false); });
    Object.keys(d.dels || {}).forEach(function (k) { add(k, true); });
    return ordem.map(function (rot) {
      var g = grupos[rot], nomes = g.nomes.slice(0, 3).join(', ') + (g.nomes.length > 3 ? ' +' + (g.nomes.length - 3) : '');
      return rot + (nomes ? ' (' + nomes + ')' : '') + ': ' + g.n + (g.n === 1 ? ' alteração' : ' alterações');
    }).join(' · ');
  }
  function nomeDaSessao() { try { var o = JSON.parse(localStorage.getItem('chefeSessao') || 'null'); return (o && o.nome) || ''; } catch (e) { return ''; } }
  async function registrarHistorico(tropa, por, nome, resumo, n, d) {
    if (!resumo) return;
    try {
      var e = { em: new Date().toISOString(), por: String(por || ''), nome: nomeDaSessao() || nome || '', resumo: resumo, n: n || 0 };
      // guarda os valores de antes (e de depois) para poder desfazer, como lista de pares: o Firebase não aceita chave com "/" nem guarda valor nulo
      if (d && d.antes && Object.keys(d.antes).length && Object.keys(d.antes).length <= 300) {
        var lista = Object.keys(d.antes).map(function (k) {
          var it = { p: k }, a = d.antes[k], dp = (d.sets && k in d.sets) ? d.sets[k] : null;
          if (a == null) it.xa = 1; else it.a = a;
          if (dp == null) it.xd = 1; else it.d = dp;
          return it;
        });
        if (JSON.stringify(lista).length < 60000) e.desf = lista;
      }
      await fetch(urlV2('historico/' + tropa), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e) });
    } catch (x) {}
  }
  var NOS_HIST = ['escoteira', 'senior', 'alcateia', 'cla', 'diretoria'];
  async function lerHistorico(qtd, nos) {
    var tudo = [];
    for (var t of (nos || NOS_HIST)) {
      try {
        var r = await fetch(urlV2('historico/' + t, 'orderBy=%22%24key%22&limitToLast=' + (qtd || 60)));
        var o = (await r.json()) || {};
        if (o.error) continue;
        Object.keys(o).forEach(function (k) { var e = o[k]; if (e && e.em) { e.tropa = t; e.id = k; tudo.push(e); } });
      } catch (e) {}
    }
    tudo.sort(function (a, b) { return a.em < b.em ? 1 : -1; });
    return tudo.slice(0, qtd || 60);
  }
  function paresDesf(e) { var l = e && e.desf; if (!l) return []; if (!Array.isArray(l)) l = Object.keys(l).map(function (k) { return l[k]; }); return l.filter(function (x) { return x && x.p; }); }
  // confere o que está salvo agora com o que aquela alteração gravou: devolve quantos itens foram mexidos de novo depois dela
  async function verificarDesfazer(e) {
    var pares = paresDesf(e), conflitos = 0, atual = {};
    var r = await fetch(urlV2(e.tropa));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    atual = flatten((await r.json()) || {});
    pares.forEach(function (x) { var agora = x.p in atual ? atual[x.p] : null, dep = x.xd ? null : x.d; if (agora !== dep) conflitos++; });
    return { total: pares.length, conflitos: conflitos };
  }
  // desfaz uma alteração: devolve os valores de antes e registra quem desfez, quando
  async function desfazerHistorico(e, quemNome, quemReg) {
    var pares = paresDesf(e);
    if (!e || !pares.length || e.desfeito) throw new Error('Esta alteração não pode ser desfeita.');
    var mapa = {}; pares.forEach(function (x) { mapa[x.p] = x.xa ? null : x.a; });
    var r = await fetch(urlV2(e.tropa), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mapa) });
    if (!r.ok) throw new Error('o banco recusou (HTTP ' + r.status + ')');
    var quando = new Date().toISOString();
    await fetch(urlV2('historico/' + e.tropa + '/' + e.id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ desfeito: { em: quando, nome: quemNome || '', por: String(quemReg || '') } }) });
    await registrarHistorico(e.tropa, quemReg, quemNome, 'Desfez a alteração: ' + e.resumo, 0);
  }
  async function podarHistorico(manter) {
    manter = manter || 300;
    for (var t of NOS_HIST) {
      try {
        var ks = Object.keys((await (await fetch(urlV2('historico/' + t, 'shallow=true'))).json()) || {}).sort();
        var apagar = ks.slice(0, Math.max(0, ks.length - manter));
        if (apagar.length) { var mapa = {}; apagar.forEach(function (k) { mapa[k] = null; }); await fetch(urlV2('historico/' + t), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mapa) }); }
      } catch (e) {}
    }
  }
  function temPendenciaLocal() { try { return Object.keys(localStorage).some(function (k) { return k.indexOf('v2pend_') === 0; }); } catch (e) { return false; } }
  function limparCacheLocal() { try { Object.keys(localStorage).filter(function (k) { return k.indexOf('v2cache_') === 0 || k.indexOf('v2pend_') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} }

  /* ---------- relatório de progressão (abre uma página pronta para imprimir / salvar como PDF) ---------- */
  function escHtml(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* ---------- relatórios em PDF (o arquivo PDF é montado aqui mesmo, sem janela de impressão: funciona no app instalado do celular) ---------- */
  function criarPdf(W, H) {
    var paginas = [], cur = null;
    function nova() { cur = []; paginas.push(cur); }
    nova();
    function rgb(hex) { var n = parseInt(String(hex || '#000000').replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (x) { return (x / 255).toFixed(3); }).join(' '); }
    var MAPA = { '—': '-', '–': '-', '’': "'", '‘': "'", '“': '"', '”': '"', '…': '...', '•': '-' };
    function lat1(s) {
      var o = '';
      String(s == null ? '' : s).split('').forEach(function (ch) {
        var c = ch.charCodeAt(0);
        if (MAPA[ch]) o += MAPA[ch]; else if (c >= 32 && c <= 126 || c >= 160 && c <= 255) o += ch; else if (c < 32) o += ' '; else o += '?';
      });
      return o.replace(/[\\()]/g, '\\$&');
    }
    var P = {
      W: W, H: H,
      nova: nova,
      texto: function (x, y, s, o) {
        o = o || {};
        cur.push('BT /' + (o.b ? 'F2' : 'F1') + ' ' + (o.t || 10) + ' Tf ' + rgb(o.c || '#222222') + ' rg ' + x.toFixed(1) + ' ' + (H - y).toFixed(1) + ' Td (' + lat1(s) + ') Tj ET');
      },
      rect: function (x, y, w, h, c) { cur.push(rgb(c) + ' rg ' + x.toFixed(1) + ' ' + (H - y - h).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + ' re f'); },
      // largura aproximada (conservadora) de um texto em Helvetica
      larg: function (s, t, b) { return String(s).length * t * (b ? 0.56 : 0.52); },
      cortar: function (s, max, t, b) {
        s = String(s == null ? '' : s);
        var n = Math.floor(max / (t * (b ? 0.56 : 0.52)));
        return s.length <= n ? s : s.slice(0, Math.max(1, n - 1)) + '...';
      },
      quebrar: function (s, max, t, b) { // quebra em linhas por palavras
        var pal = String(s).split(/\s+/), linhas = [], l = '';
        var n = Math.floor(max / (t * (b ? 0.56 : 0.52)));
        pal.forEach(function (p) { if ((l + ' ' + p).trim().length > n && l) { linhas.push(l); l = p; } else l = (l + ' ' + p).trim(); });
        if (l) linhas.push(l);
        return linhas;
      },
      paginaAtual: function () { return paginas.length; },
      total: function () { return paginas.length; },
      bytes: function () {
        var objs = [], partes = [];
        function add(s) { objs.push(s); return objs.length; }
        add('<< /Type /Catalog /Pages 2 0 R >>');
        add(''); // pages (preenchido depois)
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        var kids = [];
        paginas.forEach(function (ops) {
          var cont = ops.join('\n');
          var c = add('<< /Length ' + cont.length + ' >>\nstream\n' + cont + '\nendstream');
          var p = add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + c + ' 0 R >>');
          kids.push(p + ' 0 R');
        });
        objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
        var out = '%PDF-1.4\n', offs = [];
        objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
        var xref = out.length;
        out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (n) { return ('0000000000' + n).slice(-10) + ' 00000 n \n'; }).join('');
        out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
        var u = new Uint8Array(out.length);
        for (var i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
        return u;
      }
    };
    return P;
  }
  async function entregarPdf(bytes, nomeArq) {
    var file = new File([bytes], nomeArq, { type: 'application/pdf' });
    var toque = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    if (toque && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: nomeArq }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    var url = URL.createObjectURL(file), a = document.createElement('a');
    a.href = url; a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function dataExtenso() { return new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }); }
  // r = { tropa, nome, info:[[rotulo,valor]], resumo:{n,total,etapa}, eixos:[{nome,cor,feitos,total,blocos:[{nome,ok,detalhe}]}], presenca:{presentes,ausentes,total}|null }
  function montarPdfJovem(r) {
    try {
      var P = criarPdf(595, 842), M = 36, y = 0, VINHO = '#6D1026';
      function novaPagina() { P.nova(); y = M + 6; }
      function rod(num) { P.texto(M, P.H - 20, 'GE Joaninha · Relatório de progressão · ' + r.nome, { t: 7.5, c: '#888888' }); P.texto(P.W - M - 40, P.H - 20, 'Pág. ' + num, { t: 7.5, c: '#888888' }); }
      var num = 1;
      y = M + 4;
      P.texto(M, y + 14, r.nome, { t: 20, b: 1, c: VINHO });
      P.texto(M, y + 30, r.tropa + ' · GE Joaninha · Relatório de progressão · ' + dataExtenso(), { t: 9, c: '#666666' });
      P.rect(M, y + 38, P.W - 2 * M, 2, VINHO);
      y += 56;
      var info = (r.info || []).filter(function (i) { return i[1]; });
      info.forEach(function (i, k) {
        var x = M + (k % 2) * 270, yy = y + Math.floor(k / 2) * 15;
        P.texto(x, yy, i[0] + ':', { t: 9.5, c: '#777777' });
        P.texto(x + P.larg(i[0] + ': ', 9.5), yy, P.cortar(i[1], 250 - P.larg(i[0] + ': ', 9.5), 9.5), { t: 9.5 });
      });
      y += Math.ceil(info.length / 2) * 15 + 8;
      var pct = r.resumo.total ? Math.round(r.resumo.n / r.resumo.total * 100) : 0;
      P.rect(M, y, P.W - 2 * M, 48, '#F6EFEA');
      P.texto(M + 12, y + 20, r.resumo.n + ' de ' + r.resumo.total + ' blocos concluídos (' + pct + '%)' + (r.resumo.etapa ? ' - etapa: ' + r.resumo.etapa : ''), { t: 12, b: 1 });
      P.rect(M + 12, y + 30, P.W - 2 * M - 24, 8, '#E4D9D0');
      if (pct) P.rect(M + 12, y + 30, (P.W - 2 * M - 24) * pct / 100, 8, VINHO);
      y += 60;
      if (r.presenca && r.presenca.total) {
        var pp = Math.round(r.presenca.presentes / r.presenca.total * 100);
        P.rect(M, y, P.W - 2 * M, 26, '#F6EFEA');
        P.texto(M + 12, y + 17, 'Presença: ' + r.presenca.presentes + ' em ' + r.presenca.total + ' atividade(s) com chamada (' + pp + '%)' + (r.presenca.ausentes ? ' - ' + r.presenca.ausentes + ' falta(s)' : ''), { t: 10 });
        y += 38;
      }
      (r.eixos || []).forEach(function (e) {
        if (y + 22 + 2 * 18 > P.H - 40) { rod(num++); novaPagina(); }
        P.rect(M, y, P.W - 2 * M, 20, e.cor);
        P.texto(M + 8, y + 14, e.nome, { t: 10.5, b: 1, c: '#FFFFFF' });
        P.texto(P.W - M - 34, y + 14, e.feitos + '/' + e.total, { t: 10.5, b: 1, c: '#FFFFFF' });
        y += 26;
        e.blocos.forEach(function (b) {
          if (y + 18 > P.H - 40) { rod(num++); novaPagina(); }
          P.texto(M + 6, y + 8, b.ok ? 'OK' : '-', { t: 9, b: 1, c: b.ok ? '#1E8449' : '#AAAAAA' });
          P.texto(M + 30, y + 8, P.cortar(b.nome, 290, 10), { t: 10 });
          P.texto(M + 340, y + 8, P.cortar(b.detalhe, P.W - 2 * M - 340, 9.5), { t: 9.5, c: '#555555' });
          P.rect(M, y + 13, P.W - 2 * M, 0.5, '#E6E0DA');
          y += 18;
        });
        y += 10;
      });
      y += 4;
      P.texto(M, y + 8, 'Os dados refletem o que estava registrado no momento da emissão.', { t: 8, c: '#888888' });
      rod(num);
      return { bytes: P.bytes(), nome: 'relatorio-' + nomeSeguro(r.nome) + '.pdf' };
    } catch (e) { console.error(e); throw e; }
  }

  // r = { tropa, resumo:{jovens, media, total}, etapas:[[nome,qtd]], colunas:[{nome,cor,total}], linhas:[{nome,patrulha,cargo,n,total,etapa,porEixo:[n],presenca}] }
  function desenharTropa(P, r, nova) {
    {
      var M = 30, y = 0, VINHO = '#6D1026', num = 1;
      if (nova) P.nova();
      function rod(n) { P.texto(M, P.H - 16, 'GE Joaninha · Relatório da ' + r.tropa, { t: 7.5, c: '#888888' }); P.texto(P.W - M - 40, P.H - 16, 'Pág. ' + n, { t: 7.5, c: '#888888' }); }
      y = M;
      P.texto(M, y + 14, r.tropa, { t: 20, b: 1, c: VINHO });
      P.texto(M, y + 30, 'GE Joaninha · Relatório de progressão da tropa · ' + dataExtenso(), { t: 9, c: '#666666' });
      P.rect(M, y + 38, P.W - 2 * M, 2, VINHO);
      y += 52;
      var cartoes = [[String(r.resumo.jovens), 'jovens'], [String(r.resumo.media), 'média de blocos (de ' + r.resumo.total + ')']].concat((r.etapas || []).map(function (e) { return [String(e[1]), e[0]]; }));
      var x = M;
      cartoes.forEach(function (c) {
        var w = Math.max(70, P.larg(c[1], 8.5) + 20);
        if (x + w > P.W - M) return;
        P.rect(x, y, w, 40, '#F6EFEA');
        P.texto(x + 10, y + 18, c[0], { t: 16, b: 1, c: VINHO });
        P.texto(x + 10, y + 32, c[1], { t: 8.5, c: '#555555' });
        x += w + 8;
      });
      y += 54;
      var col = { nome: M, pat: M + 140, cargo: M + 222, etapa: M + 294, bl: M + 362, eixo0: M + 452, w: 66 };
      col.pres = col.eixo0 + 4 * col.w + 2;
      function cabecalho() {
        P.rect(M, y, P.W - 2 * M, 28, VINHO);
        [['Jovem', col.nome], [r.rotuloGrupo || 'Patrulha', col.pat], r.semCargo ? ['', col.cargo] : ['Cargo', col.cargo], ['Etapa', col.etapa], ['Blocos', col.bl]].forEach(function (c) { P.texto(c[1] + 4, y + 17, c[0], { t: 9, b: 1, c: '#FFFFFF' }); });
        r.colunas.forEach(function (c, i) {
          var cx = col.eixo0 + i * col.w;
          P.rect(cx, y, col.w - 2, 28, c.cor);
          P.quebrar(c.nome, col.w - 8, 7, true).slice(0, 2).forEach(function (l, k) { P.texto(cx + 3, y + 11 + k * 9, l, { t: 7, b: 1, c: '#FFFFFF' }); });
        });
        P.texto(col.pres + 4, y + 17, 'Presença', { t: 8, b: 1, c: '#FFFFFF' });
        y += 32;
      }
      cabecalho();
      r.linhas.forEach(function (l, k) {
        if (y + 22 > P.H - 30) { rod(num++); P.nova(); y = M; cabecalho(); }
        if (k % 2) P.rect(M, y - 2, P.W - 2 * M, 22, '#FAF6F2');
        P.texto(col.nome + 4, y + 11, P.cortar(l.nome, 132, 9.5, true), { t: 9.5, b: 1 });
        P.texto(col.pat + 4, y + 11, P.cortar(l.patrulha, 74, 9), { t: 9 });
        if (!r.semCargo) P.texto(col.cargo + 4, y + 11, P.cortar(l.cargo, 66, 9), { t: 9 });
        P.texto(col.etapa + 4, y + 11, P.cortar(l.etapa, 64, 9), { t: 9 });
        var pc = l.total ? l.n / l.total : 0;
        P.texto(col.bl + 4, y + 8, l.n + '/' + l.total, { t: 9 });
        P.rect(col.bl + 4, y + 11, 76, 5, '#E4D9D0');
        if (pc) P.rect(col.bl + 4, y + 11, 76 * pc, 5, VINHO);
        l.porEixo.forEach(function (n, i) { P.texto(col.eixo0 + i * col.w + 20, y + 11, n + '/' + r.colunas[i].total, { t: 9 }); });
        P.texto(col.pres + 14, y + 11, l.presenca || '-', { t: 9 });
        y += 22;
      });
      y += 10;
      if (y + 12 < P.H - 30) P.texto(M, y + 8, 'Os dados refletem o que estava registrado no momento da emissão.', { t: 8, c: '#888888' });
      rod(num);
    }
  }
  function montarPdfTropa(r) {
    try { var P = criarPdf(842, 595); desenharTropa(P, r, false); return { bytes: P.bytes(), nome: 'relatorio-' + nomeSeguro(r.tropa) + '.pdf' }; }
    catch (e) { console.error(e); throw e; }
  }
  // Relatório do grupo inteiro: uma lista de relatórios de tropa/seção (mesmo formato do abrirRelatorioTropa), um depois do outro.
  function montarPdfGrupo(specs) {
    try { var P = criarPdf(842, 595); specs.forEach(function (r, i) { desenharTropa(P, r, i > 0); }); return { bytes: P.bytes(), nome: 'relatorio-grupo.pdf' }; }
    catch (e) { console.error(e); throw e; }
  }


  /* ---------- tela de visualização do relatório (abre dentro do app; daqui dá para baixar o PDF ou imprimir) ---------- */
  var CSS_REL = '*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#222;margin:0;padding:18px;max-width:900px;margin:auto;font-size:13px;line-height:1.4}' +
    'header{border-bottom:3px solid #6D1026;padding-bottom:10px;margin-bottom:14px}h1{margin:0;font-size:22px;color:#6D1026}.sub{color:#666;font-size:12px;margin-top:2px}' +
    '.info{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin:12px 0}.info div span{color:#777}' +
    '.resumo{background:#F6EFEA;border-radius:8px;padding:12px 14px;margin:12px 0}.resumo b{font-size:15px}.barra{height:10px;background:#E4D9D0;border-radius:6px;margin-top:8px;overflow:hidden}.barra i{display:block;height:100%;background:#6D1026}' +
    '.eixo{margin-top:14px;break-inside:avoid}.eixo h2{font-size:14px;margin:0 0 6px;padding:6px 10px;border-radius:6px;color:#fff;display:flex;justify-content:space-between}' +
    'table{width:100%;border-collapse:collapse}td{padding:5px 8px;border-bottom:1px solid #EEE;vertical-align:top}td.s{width:26px;text-align:center;font-weight:bold}.ok{color:#1E8449}.pend{color:#B0A89F}td.d{color:#666;text-align:right}' +
    '.cards{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.card{background:#F6EFEA;border-radius:8px;padding:10px 14px;min-width:110px}.card b{display:block;font-size:20px;color:#6D1026}' +
    'th{background:#6D1026;color:#fff;text-align:left;padding:6px 8px;font-size:11px}th.e{text-align:center}td.c{text-align:center}.tb{overflow-x:auto}.tb table{min-width:720px}tr{break-inside:avoid}' +
    'footer{margin-top:20px;border-top:1px solid #DDD;padding-top:8px;color:#888;font-size:11px}';
  function htmlJovem(r) {
    var pct = r.resumo.total ? Math.round(r.resumo.n / r.resumo.total * 100) : 0;
    var h = '<header><h1>' + escHtml(r.nome) + '</h1><div class="sub">' + escHtml(r.tropa) + ' · GE Joaninha · Relatório de progressão · ' + escHtml(dataExtenso()) + '</div></header>';
    var info = (r.info || []).filter(function (i) { return i[1]; });
    if (info.length) h += '<div class="info">' + info.map(function (i) { return '<div><span>' + escHtml(i[0]) + ':</span> ' + escHtml(i[1]) + '</div>'; }).join('') + '</div>';
    h += '<div class="resumo"><b>' + r.resumo.n + ' de ' + r.resumo.total + ' blocos concluídos</b> (' + pct + '%)' + (r.resumo.etapa ? ' — etapa: <b>' + escHtml(r.resumo.etapa) + '</b>' : '') + '<div class="barra"><i style="width:' + pct + '%"></i></div></div>';
    if (r.presenca && r.presenca.total) {
      var pp = Math.round(r.presenca.presentes / r.presenca.total * 100);
      h += '<div class="resumo"><b>Presença:</b> ' + r.presenca.presentes + ' em ' + r.presenca.total + ' atividade(s) com chamada (' + pp + '%)' + (r.presenca.ausentes ? ' · ' + r.presenca.ausentes + ' falta(s)' : '') + '</div>';
    }
    (r.eixos || []).forEach(function (e) {
      h += '<div class="eixo"><h2 style="background:' + escHtml(e.cor) + '"><span>' + escHtml(e.nome) + '</span><span>' + e.feitos + '/' + e.total + '</span></h2><table>' +
        e.blocos.map(function (b) { return '<tr><td class="s ' + (b.ok ? 'ok' : 'pend') + '">' + (b.ok ? '✓' : '○') + '</td><td>' + escHtml(b.nome) + '</td><td class="d">' + escHtml(b.detalhe) + '</td></tr>'; }).join('') + '</table></div>';
    });
    return h + '<footer>Os dados refletem o que estava registrado no momento da emissão.</footer>';
  }
  function htmlTropa(r) {
    var h = '<header><h1>' + escHtml(r.tropa) + '</h1><div class="sub">GE Joaninha · Relatório de progressão da tropa · ' + escHtml(dataExtenso()) + '</div></header>' +
      '<div class="cards"><div class="card"><b>' + r.resumo.jovens + '</b>jovens</div><div class="card"><b>' + r.resumo.media + '</b>média de blocos (de ' + r.resumo.total + ')</div>' +
      (r.etapas || []).map(function (e) { return '<div class="card"><b>' + e[1] + '</b>' + escHtml(e[0]) + '</div>'; }).join('') + '</div>' +
      '<div class="tb"><table><thead><tr><th>Jovem</th><th>' + (r.rotuloGrupo || 'Patrulha') + '</th>' + (r.semCargo ? '' : '<th>Cargo</th>') + '<th>Etapa</th><th>Blocos</th>' +
      (r.colunas || []).map(function (c) { return '<th class="e" style="background:' + escHtml(c.cor) + '">' + escHtml(c.nome) + '</th>'; }).join('') + '<th class="e">Presença</th></tr></thead><tbody>' +
      r.linhas.map(function (l) {
        var pct = l.total ? Math.round(l.n / l.total * 100) : 0;
        return '<tr><td><b>' + escHtml(l.nome) + '</b></td><td>' + escHtml(l.patrulha) + '</td>' + (r.semCargo ? '' : '<td>' + escHtml(l.cargo) + '</td>') + '<td>' + escHtml(l.etapa) + '</td>' +
          '<td style="min-width:100px">' + l.n + '/' + l.total + '<div class="barra" style="height:6px;margin-top:3px"><i style="width:' + pct + '%"></i></div></td>' +
          l.porEixo.map(function (n, i) { return '<td class="c">' + n + '/' + r.colunas[i].total + '</td>'; }).join('') + '<td class="c">' + escHtml(l.presenca || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div><footer>Os dados refletem o que estava registrado no momento da emissão.</footer>';
    return h;
  }
  function visualizarRelatorio(titulo, corpoHtml, gerarPdf, paisagem) {
    var ant = document.getElementById('v2RelatorioOv'); if (ant) ant.remove();
    var toque = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    var ov = document.createElement('div');
    ov.id = 'v2RelatorioOv';
    ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:100000;background:#EDE7E0;display:flex;flex-direction:column;font-family:Arial,sans-serif';
    var btn = 'border:0;border-radius:18px;padding:9px 14px;font-size:13px;font-weight:bold;cursor:pointer;';
    ov.innerHTML = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;background:#6D1026;color:#fff">' +
      '<span style="flex:1;min-width:140px;font-size:14px;font-weight:bold">' + escHtml(titulo) + '</span>' +
      '<button id="v2RelBaixar" style="' + btn + 'background:#fff;color:#6D1026">' + (toque ? '⬇ Baixar / compartilhar PDF' : '⬇ Baixar PDF') + '</button>' +
      (toque ? '' : '<button id="v2RelImprimir" style="' + btn + 'background:#fff;color:#6D1026">🖨 Imprimir</button>') +
      '<button id="v2RelFechar" style="' + btn + 'background:transparent;color:#fff;border:1px solid #fff">✕ Fechar</button></div>' +
      (toque ? '<div style="padding:6px 12px;font-size:11px;color:#555;background:#F6EFEA">Para imprimir no celular: toque em Baixar / compartilhar PDF e escolha "Imprimir".</div>' : '') +
      '<iframe id="v2RelFrame" style="flex:1;border:0;width:100%;background:#fff"></iframe>';
    document.body.appendChild(ov);
    var fr = document.getElementById('v2RelFrame');
    fr.srcdoc = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escHtml(titulo) + '</title><style>' + CSS_REL +
      '@media print{body{padding:0}}@page{margin:12mm;size:A4 ' + (paisagem ? 'landscape' : 'portrait') + '}</style></head><body>' + corpoHtml + '</body></html>';
    function fechar() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') fechar(); }
    document.addEventListener('keydown', esc);
    document.getElementById('v2RelFechar').onclick = fechar;
    document.getElementById('v2RelBaixar').onclick = function () {
      try { var p = gerarPdf(); entregarPdf(p.bytes, p.nome); } catch (e) { alert('Não consegui gerar o PDF: ' + e.message); }
    };
    var bi = document.getElementById('v2RelImprimir');
    if (bi) bi.onclick = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { alert('Não consegui abrir a impressão. Use "Baixar PDF" e imprima o arquivo.'); } };
  }
  // Abre o relatório em outra aba do navegador (página própria, com botões de baixar PDF e imprimir).
  // O PDF já vai dentro da página, então os botões funcionam mesmo se a aba ficar aberta sem o app.
  function abrirNovaAba(titulo, corpoHtml, gerarPdf, paisagem) {
    var pdf;
    try { pdf = gerarPdf(); } catch (e) { alert('Não consegui gerar o relatório: ' + e.message); return; }
    var bin = '', CH = 8192;
    for (var i = 0; i < pdf.bytes.length; i += CH) bin += String.fromCharCode.apply(null, pdf.bytes.subarray(i, i + CH));
    var b64 = btoa(bin);
    var script = 'var B64="' + b64 + '",NOME=' + JSON.stringify(pdf.nome) + ';' +
      'function arq(){var s=atob(B64),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new File([u],NOME,{type:"application/pdf"});}' +
      'async function baixar(){var f=arq();var toque=matchMedia("(pointer:coarse)").matches;' +
      'if(toque&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:NOME});return;}catch(e){if(e&&e.name==="AbortError")return;}}' +
      'var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=NOME;document.body.appendChild(a);a.click();a.remove();}' +
      'function imprimir(){window.print();}';
    var btn = 'border:0;border-radius:18px;padding:9px 14px;font-size:13px;font-weight:bold;cursor:pointer;background:#fff;color:#6D1026;';
    var html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escHtml(titulo) + '</title><style>' + CSS_REL +
      '.acoes{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 14px;background:#6D1026;color:#fff;margin:-18px -18px 14px}.acoes span{flex:1;min-width:140px;font-weight:bold;font-size:14px}' +
      '@media print{.acoes{display:none}body{padding:0}}@page{margin:12mm;size:A4 ' + (paisagem ? 'landscape' : 'portrait') + '}</style></head><body>' +
      '<div class="acoes"><span>' + escHtml(titulo) + '</span><button style="' + btn + '" onclick="baixar()">⬇ Baixar PDF</button><button style="' + btn + '" onclick="imprimir()">🖨 Imprimir</button></div>' +
      corpoHtml + '<script>' + script + '<\/script></body></html>';
    var url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    // se este código roda dentro do iframe da Sênior, abre a aba a partir da página principal (como a Escoteira faz)
    var abridor = window;
    try { if (window.top && window.top !== window && window.top.document) abridor = window.top; } catch (e) {}
    var w = abridor.open(url, '_blank');
    if (!w) { visualizarRelatorio(titulo, corpoHtml, function () { return pdf; }, paisagem); } // navegador não deixou abrir outra aba: mostra dentro do app
    setTimeout(function () { URL.revokeObjectURL(url); }, 600000);
  }
  function abrirRelatorio(r) { abrirNovaAba('Relatório — ' + r.nome, htmlJovem(r), function () { return montarPdfJovem(r); }, false); }
  // ---- versão resumida: quadro geral (números por eixo, etapa e patrulha), sem a lista de cada jovem ----
  function resumoDe(r) {
    var n = r.linhas.length || 1, eixos = (r.colunas || []).map(function (c, i) {
      var soma = 0; r.linhas.forEach(function (l) { soma += l.porEixo[i] || 0; });
      var tot = c.total * n; return { nome: c.nome, cor: c.cor, pct: tot ? Math.round(soma / tot * 100) : 0, soma: soma, tot: tot };
    });
    var pats = {}, ordem = [];
    r.linhas.forEach(function (l) { var k = l.patrulha || '—'; if (!pats[k]) { pats[k] = { nome: k, n: 0, bl: 0, tot: 0 }; ordem.push(k); } pats[k].n++; pats[k].bl += l.n; pats[k].tot += l.total; });
    var ps = ordem.map(function (k) { var x = pats[k]; return { nome: x.nome, n: x.n, pct: x.tot ? Math.round(x.bl / x.tot * 100) : 0 }; });
    var pres = [], tp = 0; r.linhas.forEach(function (l) { var m = /(\d+)\s*%/.exec(l.presenca || ''); if (m) { pres.push(+m[1]); tp += +m[1]; } });
    return { eixos: eixos, pats: ps, presMedia: pres.length ? Math.round(tp / pres.length) : null };
  }
  function htmlTropaResumo(r) {
    var q = resumoDe(r);
    var h = '<header><h1>' + escHtml(r.tropa) + '</h1><div class="sub">GE Joaninha · Resumo geral da seção · ' + escHtml(dataExtenso()) + '</div></header>' +
      '<div class="cards"><div class="card"><b>' + r.resumo.jovens + '</b>jovens</div><div class="card"><b>' + r.resumo.media + '</b>média de blocos (de ' + r.resumo.total + ')</div>' + (q.presMedia != null ? '<div class="card"><b>' + q.presMedia + '%</b>presença média</div>' : '') +
      (r.etapas || []).map(function (e) { return '<div class="card"><b>' + e[1] + '</b>' + escHtml(e[0]) + '</div>'; }).join('') + '</div>';
    if (q.eixos.length) h += '<h3>Progresso por eixo</h3>' + q.eixos.map(function (e) { return '<div style="margin:6px 0"><b>' + escHtml(e.nome) + '</b> · ' + e.pct + '%<div class="barra" style="height:8px"><i style="width:' + e.pct + '%;background:' + escHtml(e.cor) + '"></i></div></div>'; }).join('');
    if (q.pats.length > 1 || (q.pats[0] && q.pats[0].nome !== '—')) h += '<h3>Por ' + escHtml((r.rotuloGrupo || 'Patrulha').toLowerCase()) + '</h3><table><thead><tr><th>' + escHtml(r.rotuloGrupo || 'Patrulha') + '</th><th class="e">Jovens</th><th>Progresso médio</th></tr></thead><tbody>' + q.pats.map(function (x) { return '<tr><td><b>' + escHtml(x.nome) + '</b></td><td class="c">' + x.n + '</td><td>' + x.pct + '%<div class="barra" style="height:6px;margin-top:3px"><i style="width:' + x.pct + '%"></i></div></td></tr>'; }).join('') + '</tbody></table>';
    return h + '<footer>Os dados refletem o que estava registrado no momento da emissão.</footer>';
  }
  function desenharTropaResumo(P, r, nova) {
    var M = 36, y = M, VINHO = '#6D1026', q = resumoDe(r);
    if (nova) P.nova();
    function rod() { P.texto(M, P.H - 16, 'GE Joaninha · Resumo da ' + r.tropa, { t: 7.5, c: '#888888' }); }
    function garantir(h) { if (y + h > P.H - 30) { rod(); P.nova(); y = M; } }
    P.texto(M, y + 14, r.tropa, { t: 20, b: 1, c: VINHO }); P.texto(M, y + 30, 'GE Joaninha · Resumo geral da seção · ' + dataExtenso(), { t: 9, c: '#666666' });
    P.rect(M, y + 38, P.W - 2 * M, 2, VINHO); y += 52;
    var cartoes = [[String(r.resumo.jovens), 'jovens'], [String(r.resumo.media), 'média de blocos (de ' + r.resumo.total + ')']].concat(q.presMedia != null ? [[q.presMedia + '%', 'presença média']] : []).concat((r.etapas || []).map(function (e) { return [String(e[1]), e[0]]; }));
    var x = M;
    cartoes.forEach(function (c) { var w = Math.max(70, P.larg(c[1], 8.5) + 20); if (x + w > P.W - M) return; P.rect(x, y, w, 40, '#F6EFEA'); P.texto(x + 10, y + 18, c[0], { t: 16, b: 1, c: VINHO }); P.texto(x + 10, y + 32, c[1], { t: 8.5, c: '#555555' }); x += w + 8; });
    y += 58;
    function barra(rot, pct, cor, det) { garantir(26); P.texto(M, y + 9, rot, { t: 10, b: 1 }); P.texto(P.W - M - 60, y + 9, det || (pct + '%'), { t: 10 }); P.rect(M, y + 13, P.W - 2 * M, 7, '#E4D9D0'); if (pct) P.rect(M, y + 13, (P.W - 2 * M) * pct / 100, 7, cor || VINHO); y += 28; }
    if (q.eixos.length) { P.texto(M, y + 10, 'Progresso por eixo', { t: 12, b: 1, c: VINHO }); y += 20; q.eixos.forEach(function (e) { barra(e.nome, e.pct, e.cor); }); y += 6; }
    if (q.pats.length > 1 || (q.pats[0] && q.pats[0].nome !== '—')) { garantir(40); P.texto(M, y + 10, 'Por ' + (r.rotuloGrupo || 'Patrulha').toLowerCase(), { t: 12, b: 1, c: VINHO }); y += 20; q.pats.forEach(function (p2) { barra(p2.nome + ' (' + p2.n + ' jovem' + (p2.n === 1 ? '' : 's') + ')', p2.pct, VINHO); }); }
    rod();
  }
  function montarPdfTropaResumo(r) { try { var P = criarPdf(595, 842); desenharTropaResumo(P, r, false); return { bytes: P.bytes(), nome: 'resumo-' + nomeSeguro(r.tropa) + '.pdf' }; } catch (e) { console.error(e); throw e; } }
  function montarPdfGrupoResumo(specs) { try { var P = criarPdf(595, 842); specs.forEach(function (r, i) { desenharTropaResumo(P, r, i > 0); }); return { bytes: P.bytes(), nome: 'resumo-grupo.pdf' }; } catch (e) { console.error(e); throw e; } }
  // pergunta qual relatório imprimir: detalhado ou resumo
  function escolherModo(aoEscolher) {
    var ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100030;display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div style="background:#fff;color:#1a1a1a;border-radius:8px;width:100%;max-width:360px;box-shadow:0 10px 40px rgba(0,0,0,.35);display:flex;flex-direction:column;max-height:90vh"><div style="padding:16px 18px 6px;font-size:16px;font-weight:800">📄 Qual relatório?</div><div style="padding:6px 18px;overflow:auto;display:flex;flex-direction:column;gap:8px;font-size:13px">'
      + '<button type="button" data-m="det" style="text-align:left;padding:12px;border-radius:8px;border:1px solid #6D1026;background:#6D1026;color:#fff;cursor:pointer;font-weight:700">📋 Detalhado<div style="font-weight:400;font-size:12px;margin-top:2px">Todos os jovens, com blocos, eixos e presença.</div></button>'
      + '<button type="button" data-m="res" style="text-align:left;padding:12px;border-radius:8px;border:1px solid #bbb;background:#fff;color:#1a1a1a;cursor:pointer;font-weight:700">📊 Resumo geral<div style="font-weight:400;font-size:12px;margin-top:2px">Quadro geral: números por eixo, etapa e patrulha. Cabe em uma folha.</div></button></div>'
      + '<div style="padding:10px 18px;border-top:1px solid rgba(0,0,0,.12);position:sticky;bottom:0;background:#fff;border-radius:0 0 8px 8px"><button type="button" data-m="" style="width:100%;padding:10px;border-radius:8px;border:1px solid #bbb;background:#fff;color:#1a1a1a;cursor:pointer;font-weight:700">Cancelar</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { var b = e.target.closest('button[data-m]'); if (!b && e.target !== ov) return; ov.remove(); if (b && b.dataset.m) aoEscolher(b.dataset.m); });
  }
  function abrirRelatorioGrupo(specs, modo) {
    if (!modo) return escolherModo(function (m) { abrirRelatorioGrupo(specs, m); });
    if (modo === 'res') {
      var cr = '<header><h1>Grupo Escoteiro Joaninha</h1><div class="sub">Resumo geral de todas as seções · ' + escHtml(dataExtenso()) + '</div></header>' + specs.map(function (r, i) { return '<div style="' + (i ? 'break-before:page;margin-top:24px' : '') + '">' + htmlTropaResumo(r).replace(/<header>.*?<\/header>/, '<h2 style="color:#6D1026;margin:0 0 6px">' + escHtml(r.tropa) + '</h2>') + '</div>'; }).join('');
      return abrirNovaAba('Resumo — Grupo', cr, function () { return montarPdfGrupoResumo(specs); }, false);
    }
    var corpo = '<header><h1>Grupo Escoteiro Joaninha</h1><div class="sub">Relatório de progressão de todas as seções · ' + escHtml(dataExtenso()) + '</div></header>' +
      '<div class="cards">' + specs.map(function (r) { return '<div class="card"><b>' + r.resumo.jovens + '</b>' + escHtml(r.tropa) + '</div>'; }).join('') + '</div>' +
      specs.map(function (r) { return '<div style="break-before:page;margin-top:24px">' + htmlTropa(r) + '</div>'; }).join('');
    abrirNovaAba('Relatório — Grupo', corpo, function () { return montarPdfGrupo(specs); }, true);
  }
  function abrirRelatorioTropa(r, modo) {
    if (!modo) return escolherModo(function (m) { abrirRelatorioTropa(r, m); });
    if (modo === 'res') return abrirNovaAba('Resumo — ' + r.tropa, htmlTropaResumo(r), function () { return montarPdfTropaResumo(r); }, false);
    abrirNovaAba('Relatório — ' + r.tropa, htmlTropa(r), function () { return montarPdfTropa(r); }, true);
  }

  /* ---------- lembrete mensal de backup (admins) ---------- */
  // Janela: últimos 5 dias do mês até o dia 5 do mês seguinte. Devolve "AAAA-MM" do mês a fechar, ou null fora da janela.
  function cicloBackup(d) {
    d = d || new Date();
    var dia = d.getDate(), ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    var y = d.getFullYear(), m = d.getMonth();
    if (dia >= ultimo - 4) { /* mês atual */ }
    else if (dia <= 5) { m--; if (m < 0) { m = 11; y--; } }
    else return null;
    return y + '-' + String(m + 1).padStart(2, '0');
  }
  function urlBackup(ciclo, tropa) {
    var t = auth.getToken();
    return CFG.DB_URL + '/' + CFG.RAIZ + '/meta/backups/' + ciclo + (tropa ? '/' + tropa : '') + '.json' + (t ? '?auth=' + encodeURIComponent(t) : '');
  }
  // Devolve { ciclo, pendentes:['alcateia','escoteira','senior','cla'] } ou null se não é hora / já foi tudo feito.
  async function lembreteBackup() {
    var ciclo = cicloBackup();
    if (!ciclo) return null;
    try {
      var r = await fetch(urlBackup(ciclo));
      if (!r.ok) return null;
      var feito = (await r.json()) || {};
      var pend = ['alcateia', 'escoteira', 'senior', 'cla'].filter(function (t) { return !feito[t]; });
      return pend.length ? { ciclo: ciclo, pendentes: pend } : null;
    } catch (e) { return null; }
  }
  async function registrarBackup(tropa, registro) {
    var ciclo = cicloBackup();
    if (!ciclo) return;
    try {
      await fetch(urlBackup(ciclo, tropa), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ por: String(registro || ''), em: new Date().toISOString() }) });
    } catch (e) {}
  }

  /* ---------- senha do app (guardada com hash PBKDF2; senhas antigas em texto continuam valendo até serem convertidas) ---------- */
  function b64(buf) { var s = ''; new Uint8Array(buf).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s); }
  function deB64(t) { var s = atob(t), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  async function derivar(senha, salt, iter) {
    var k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
    return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iter }, k, 256));
  }
  async function hashSenha(senha) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iter = 100000;
    return 'pbkdf2$' + iter + '$' + b64(salt) + '$' + await derivar(String(senha), salt, iter);
  }
  function senhaComHash(g) { return typeof g === 'string' && g.indexOf('pbkdf2$') === 0; }
  // guardada vazia → vale o número do registro; com hash → confere o hash; senão (antigo) → compara o texto
  async function conferirSenha(digitada, guardada, registro) {
    if (!guardada) return digitada === registro;
    if (!senhaComHash(guardada)) return digitada === guardada;
    try {
      var p = guardada.split('$');
      return (await derivar(String(digitada), deB64(p[2]), parseInt(p[1], 10))) === p[3];
    } catch (e) { return false; }
  }

  root.V2 = {
    abrirRelatorio: abrirRelatorio, abrirRelatorioTropa: abrirRelatorioTropa, abrirRelatorioGrupo: abrirRelatorioGrupo,
    snapshot: snapshot, listarSnapshots: listarSnapshots, lerSnapshot: lerSnapshot, protegerAntes: protegerAntes,
    resumirDiff: resumirDiff, registrarHistorico: registrarHistorico, lerHistorico: lerHistorico, desfazerHistorico: desfazerHistorico, verificarDesfazer: verificarDesfazer, podarHistorico: podarHistorico, limparCacheLocal: limparCacheLocal, temPendenciaLocal: temPendenciaLocal,
    hashSenha: hashSenha, conferirSenha: conferirSenha, senhaComHash: senhaComHash,
    cicloBackup: cicloBackup, lembreteBackup: lembreteBackup, registrarBackup: registrarBackup,
    CFG: CFG, escKey: escKey, unescKey: unescKey, enc: enc, dec: dec, encDados: encDados, decDados: decDados, decCampo: decCampo,
    flatten: flatten, diff: diff, canon: canon, canonStr: canonStr, setAt: setAt, podar: podar, aplicarMulti: aplicarMulti,
    configurarAuth: configurarAuth, criarStore: criarStore,
    subirAnexo: subirAnexo, garantirAnexos: garantirAnexos, removerAnexo: removerAnexo, baixarAnexo: baixarAnexo,
    ehAnexoInline: ehAnexoInline, gravarAnexo: gravarAnexo, urlAnexoDb: urlAnexoDb, nomeSeguro: nomeSeguro,
    criarPdf: criarPdf, entregarPdf: entregarPdf,
    lerCamposPublicos: lerCamposPublicos, paxtuLer: paxtuLer, paxtuLimpar: function () { paxtuCache = {}; }, paxtuTestar: paxtuTestar, paxtuGravar: paxtuGravar, paxtuPreencher: paxtuPreencher, comEspera: comEspera, pagina: pagina, sleep: sleep, fetchTimeout: fetchTimeout
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.V2;
})(typeof window !== 'undefined' ? window : globalThis);


/* ============================================================
   Tabela de eixos e blocos da Tropa Escoteira (usada por index.html e visualizacao.html).
   Para ajustar um bloco ou uma ação, edite SÓ aqui.
   ============================================================ */
window.V2_BLOCOS = (function () {
/* blocos.js — tabela de eixos e blocos da Tropa Escoteira, usada por index.html e visualizacao.html.
   Para ajustar um bloco ou uma ação, edite SÓ aqui. */
const ICONE_FOLHA = '<svg viewBox="0 0 24 24" fill="white"><path d="M12 2C6.5 3.5 4 8 4 13c0 4.4 3.6 8 8 8s8-3.6 8-8c0-6-3.5-9.5-8-11z"/><rect x="11.3" y="6" width="1.4" height="13" fill="white" opacity="0.55"/></svg>';
const ICONE_POMBA = '<svg viewBox="0 0 24 24" fill="white"><path d="M23 4.2c-.8.5-1.7.8-2.6.9a4.7 4.7 0 0 0 2-2.6c-.9.5-1.9.9-3 1.1a4.6 4.6 0 0 0-7.9 4.2A13.1 13.1 0 0 1 2 2.9a4.6 4.6 0 0 0 1.4 6.2 4.6 4.6 0 0 1-2.1-.6v.1a4.6 4.6 0 0 0 3.7 4.5c-.7.2-1.4.2-2 .1a4.6 4.6 0 0 0 4.3 3.2A9.3 9.3 0 0 1 0 18.6a13 13 0 0 0 7.1 2.1c8.5 0 13.2-7.4 13.2-13.8v-.6c.9-.6 1.7-1.4 2.3-2.3z"/></svg>';
const ICONE_MAOS_CORACAO = '<svg viewBox="0 0 24 24" fill="white"><path d="M12.5 6.7c1.6-1.9 4.4-2.2 6.2-.5 1.8 1.7 1.9 4.5.2 6.3L12 19.5l-6.9-7c-1.7-1.8-1.6-4.6.2-6.3 1.8-1.7 4.6-1.4 6.2.5z"/><path d="M2.5 12.2 5.2 9.6a1.7 1.7 0 0 1 2.3 0l.5.5-1.6 1.7a1.15 1.15 0 0 0 1.6 1.65l2.2-2.2 1.1 1.15-2.2 2.2a1.15 1.15 0 0 0 1.6 1.65l2.2-2.2" fill="none" stroke="white" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/></svg>';
const ICONE_BUSSOLA = '<svg viewBox="0 0 24 24" fill="white"><path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 1.8a9.2 9.2 0 1 1 0 18.4 9.2 9.2 0 0 1 0-18.4z"/><path d="M16.5 7.5 13 13l-5.5 3.5L11 11z"/></svg>';

const EIXOS = [
{ id:'ma', nome:'Meio Ambiente', cor:'#5CB85C', icone: ICONE_FOLHA, blocos:['mudancas','consumo','preservacao','vida_ar'] },
{ id:'pd', nome:'Paz e Desenvolvimento', cor:'#1B3B6F', icone: ICONE_POMBA, blocos:['paz','heranca','democracia','comunidade','valores'] },
{ id:'sb', nome:'Saúde e Bem-estar', cor:'#DB9270', icone: ICONE_MAOS_CORACAO, blocos:['habitos','saude_mental','cuidado','vinculos','espiritualidade'] },
{ id:'hv', nome:'Habilidades para a Vida', cor:'#E0355F', icone: ICONE_BUSSOLA, blocos:['criatividade','inteligencia','aprendizagem','autonomia'] },
];

const BLOCOS = {
criatividade:{nome:'1. Criatividade e Inovação', metaVar:4,
fixas:['Animar um Fogo de Conselho em um acampamento da patrulha ou de tropa.','Aplicar conceitos básicos de estruturas (cavaletes, encaixes, ancoragens) em projetos como pontes, balsas, pórticos ou outras pioneirias.'],
variaveis:['Organizar uma atividade de divulgação do escotismo no colégio, usando diferentes recursos: vídeos, cartazes, panfletos etc.','Conhecer e cantar canções e danças apropriadas para diferentes momentos.','Criar uma campanha publicitária divertida promovendo algum projeto ou atividade da patrulha ou Tropa Escoteira.','Construir equipamentos improvisados de campo (mesa, suporte, abrigo, utensílios) utilizando materiais disponíveis.','Propor e implementar soluções criativas para reduzir custos de uma atividade, aproveitando materiais recicláveis ou doados.','Ensinar e aplicar dois novos jogos para sua tropa.','Criar alternativas criativas para decorar o canto da patrulha ou o acampamento.','Participar de um festival de talentos na tropa.','Improvisar apresentações artísticas (esquetes, músicas, danças) em um Fogo de Conselho, explorando recursos disponíveis.','Criar um vídeo de divulgação das atividades de sua patrulha ou tropa.','Especialidade - Equivalente a 1 item variável']},
inteligencia:{nome:'2. Inteligência Emocional', metaVar:4,
fixas:['Identificar situações perigosas e de maus tratos, sabendo como agir e a quem recorrer.'],
variaveis:['Conversar com a patrulha sobre pontos fortes e de melhoria no desempenho da equipe em atividades e acampamentos.','Identificar seus medos e suas emoções diante a um obstáculo desafiador, trabalhando para conseguir superá-lo.','Em um acampamento, participar de um turno de ronda com outro companheiro de patrulha, refletindo sobre o cuidado com o outro.','Participar de jogos ou competições, respeitando regras e resultados.','Em uma atividade de patrulha ou de tropa aplicar técnicas de respiração, relaxamento ou meditação antes de um grande desafio.','Participar de rodas de conversa ou momentos de partilha após atividades intensas, ouvindo e respeitando as emoções dos demais.','Escrever uma pequena carta para si mesmo com palavras de incentivo, lembrando de suas qualidades e dando sugestões de como você pode superar desafios futuros.','Criar e encenar uma pequena história em que o personagem passa por dificuldades e encontra formas saudáveis de lidar com elas.','Especialidade - Equivalente a 1 item variável']},
aprendizagem:{nome:'3. Aprendizagem Contínua e Desenvolvimento Vocacional', metaVar:4,
fixas:['Conquistar, no Ramo Escoteiro, uma especialidade sobre um tema de seu interesse e que seja um conhecimento novo.','Em conjunto com a sua patrulha, realizar um Percurso de Gilwell de pelo menos 3km.'],
variaveis:['Enviar e receber mensagens simples em Alfabeto Fonético, Código Internacional de Sinais, Semáfora, Heliografia, Cifra de César ou Criptografia.','Visitar com a sua patrulha: hospital, quartel de bombeiros, delegacia, empresas, comércios locais ou outros para conhecer o funcionamento de diferentes profissões.','Conhecer o funcionamento de serviços de internet, rádio e TV, e usar esses conhecimentos para resolver problemas técnicos.','Convidar um especialista da comunidade para dialogar com a tropa e esclarecer dúvidas sobre determinado tema ou profissão.','Utilizar corretamente um rádio comunicador em atividade da patrulha.','Realizar uma pesquisa sobre um tema escolhido e apresentar os resultados para a patrulha ou tropa em formato criativo (cartaz, teatro, vídeo, oficina).','Planejar e executar, em conjunto com a sua patrulha, uma ação de serviço comunitário baseada em informações pesquisadas sobre necessidades locais.','Especialidade - Equivalente a 1 item variável']},
autonomia:{nome:'4. Autonomia e Liderança', metaVar:5,
fixas:['Montar corretamente uma mochila para um acampamento, mantendo o equipamento pessoal em bom estado.'],
variaveis:['Contribuir para o planejamento e a organização de uma excursão de patrulha.','Fazer uma excursão urbana com a sua patrulha ou tropa, se locomovendo por meio de transportes públicos como ônibus, trens, metrô, entre outros.','Pesquisar e realizar as compras dos alimentos para um acampamento, apresentando para a patrulha uma prestação de contas.','Saber onde encontrar, identificando em um mapa, os principais serviços públicos na cidade.','Planejar e executar em patrulha um projeto de captação de recursos para participação em uma atividade escoteira.','Participar de atividades ou oficinas sobre finanças pessoais.','Assumir pelo menos três encargos diferentes na patrulha, sendo bem avaliado pelos seus companheiros.','Administrar o fundo de patrulha por pelo menos três meses, registrando receitas e despesas, e utilizar os recursos em atividades planejadas pela patrulha.','Registrar receitas e despesas simples ou da mesada em planilha ou caderno por um período determinado.','Conduzir uma reunião de patrulha como monitor ou secretário, registrando decisões e acompanhando sua execução.','Especialidade - Equivalente a 1 item variável']},
mudancas:{nome:'5. Mudanças Climáticas', metaVar:5,
fixas:[],
variaveis:['Em um acampamento, criar uma estação meteorológica simples para registrar temperatura, umidade, direção do vento, nuvens e possíveis mudanças no tempo.','Participar da construção de um fogão solar e usá-lo em um acampamento de patrulha ou tropa.','Participar de uma excursão urbana com foco ecológico, identificando situações de risco para a sociedade referentes às mudanças climáticas.','Visitar ou participar de uma atividade com uma organização que atua em prol do meio ambiente.','Em uma excursão ou acampamento em área não urbana, identificar ações prejudiciais à natureza, como extrativismo e mineração, e listar seus impactos.','Planejar e participar de uma excursão, utilizando meios de transporte que dependem de fontes de energia limpa (bicicleta, ônibus elétrico, embarcação a remo, entre outros).','Organizar, com sua patrulha ou tropa, um projeto de conscientização sobre o uso de energia e água em sua escola, condomínio ou sede da UEL.','Participar de mutirões de plantio de mudas ou cultivo de uma horta em casa, na escola ou na UEL.','Especialidade - Equivalente a 1 item variável']},
consumo:{nome:'6. Consumo Responsável', metaVar:5,
fixas:['Em acampamentos e excursões, criar soluções para melhorar a higiene e conforto e classificar os resíduos em categorias, tratando-os adequadamente.','Planejar adequadamente e adquirir as quantidades dos alimentos para refeições em um acampamento para sua patrulha, evitando desperdício.'],
variaveis:['Registrar e analisar o consumo de água e energia da sua residência, buscando ideias para economizar, e apresentar para sua patrulha os resultados.','Avaliar o impacto ambiental de uma atividade e apresentar alternativas mais sustentáveis.','Visitar uma estação de energia renovável, uma estação de tratamento de água, uma cooperativa ou usina de reciclagem ou outras opções semelhantes.','Consertar objetos simples, como brinquedos ou pequenos eletrodomésticos.','Utilizar embalagens retornáveis ou reutilizáveis nas refeições de campo, evitando descartáveis.','Separar resíduos orgânicos e criar um sistema de compostagem caseira.','Criar uma campanha educativa para a tropa sobre consumo consciente e economia de recursos.','Trocar roupas, livros ou jogos com amigos e familiares em vez de comprar novos.','Organizar, com sua patrulha, uma campanha de conscientização sobre consumo responsável.','Confeccionar utensílios ou equipamentos a partir de materiais reciclados para uso nas atividades da patrulha.','Planejar e realizar as refeições de um dia de acampamento sem carne, garantindo a ingestão adequada de proteínas.','Organizar, cuidar e fazer reparos nos materiais da patrulha.','Especialidade - Equivalente a 1 item variável']},
preservacao:{nome:'7. Preservação da Biodiversidade', metaVar:5,
fixas:['Participar, em patrulha, de uma atividade de exploração em ambiente natural, reconhecendo a fauna e a flora locais e identificando riscos à preservação, além de propor soluções para evitá-los.'],
variaveis:['Reconhecer os animais venenosos e peçonhentos da região e saber como agir em casos de picadas ou contaminação.','Planejar e executar um projeto ambiental com a patrulha ou tropa.','Plantar uma espécie nativa e observar seu crescimento, registrando cada etapa.','Identificar as pegadas de pelo menos cinco animais da fauna brasileira e realizar levantamento das pegadas em áreas naturais.','Participar de uma atividade de mergulho que tenha o objetivo de conhecer e explorar a vida na água.','Participar de uma atividade de observação de animais noturnos com sua patrulha.','Observar e registrar espécies de aves, insetos, plantas ou outros animais durante um acampamento ou excursão.','Visitar parques, reservas ou centros de proteção ambiental para conhecer ações de preservação da fauna e da flora.','Construir comedouros ou bebedouros para aves e instalar em áreas adequadas, acompanhando seu uso.','Criar materiais educativos, como vídeos ou posts, sobre a importância de preservar a biodiversidade.','Especialidade - Equivalente a 1 item variável']},
vida_ar:{nome:'8. Vida ao Ar Livre', metaVar:5,
fixas:['Montar o campo de patrulha com pioneirias como mesa, pórtico e canto do lenhador, utilizando amarras adequadas.','Aplicar os nós direito, correr, aselha, volta do fiel, escolta, durante um acampamento sabendo sua utilização.','Escolher corretamente o local para montagem da barraca, incluindo técnicas de montagem, desmontagem e acondicionamento durante um acampamento de patrulha ou tropa.','Manusear corretamente ferramentas de corte e sapa durante um acampamento de patrulha ou tropa, zelando pela segurança e realizando reparos.','Preparar e executar uma fogueira para uma refeição mateira durante um acampamento de patrulha ou tropa, seguindo as técnicas de segurança.','Participar de ao menos duas excursões ao ar livre (patrulha ou tropa), utilizando normas de baixo impacto ambiental.','Participar de ao menos dois acampamentos ao ar livre (patrulha ou tropa), utilizando normas de baixo impacto ambiental.','Orientar-se com recursos naturais, bússola e mapa, utilizando azimutes.'],
variaveis:['Participar de um percurso no campo de pelo menos 1 km utilizando sinais de pista.','Colaborar na preparação de alimentos para a patrulha em pelo menos três atividades ao ar livre, sendo uma delas no estilo comida mateira, sem utensílios.','Desenvolver soluções para purificação e consumo de água em um acampamento.','Aplicar técnicas de "tocaia" em jogos com a patrulha.','Participar da construção de um fogão suspenso ou forno de acampamento para o preparo de uma refeição.','Construir e pernoitar em um bivaque ou abrigo natural durante uma atividade de patrulha.','Confeccionar falcaças, nó catau, lais de guia, pescador, oito duplo e demonstrar cuidados com as cordas.','Participar de uma atividade aquática com a tropa, seguindo as normas de segurança.','Desenhar um croqui de um acampamento, usando sinais topográficos.','Especialidade - Equivalente a 1 item variável']},
paz:{nome:'9. Promoção da Paz', metaVar:4,
fixas:['Aplicar uma atividade para a patrulha sobre Direitos Humanos ou os Direitos da Criança e do Adolescente.'],
variaveis:['Convidar a patrulha a cooperar em ações organizadas por uma comunidade em favor de pessoas vulneráveis.','Participar de uma excursão com sua patrulha ou tropa visitando diferentes templos e conhecendo um pouco mais sobre cada religião.','Participar de eventos de trocas culturais entre jovens de diferentes origens para estimular o respeito mútuo.','Participar de uma atividade com outro grupo escoteiro ou seção autônoma e refletir sobre o que é Fraternidade Mundial Escoteira.','Conhecer as diferentes denominações de fé e crença de amigos da patrulha, tropa, escola e comunidade.','Promover uma campanha que incentive atitudes de respeito e cooperação entre todos.','Convidar representantes de diferentes crenças para compartilhar experiências e responder perguntas da tropa.','Criar com sua patrulha ou seção um calendário de celebrações religiosas das diferentes denominações de fé e crença ali presentes.','Especialidade - Equivalente a 1 item variável']},
heranca:{nome:'10. Herança Cultural', metaVar:5,
fixas:['Realizar o hasteamento ou arriamento da bandeira em cerimônia de abertura ou encerramento de atividade.'],
variaveis:['Desenvolver sua "Árvore Genealógica", pesquisando seu sobrenome, significado e a história dos seus antepassados, situando-os no contexto histórico, e apresentá-la para sua patrulha.','Participar das cerimônias com os símbolos nacionais e cantar o Hino Nacional corretamente.','Apresentar para sua patrulha ou tropa histórias de mulheres que se destacaram em nosso país.','Participar, com sua patrulha, de uma comemoração ou festa típica da sua região.','Participar, com sua patrulha, de um safari fotográfico em sua cidade, identificando os locais de importância histórica da localidade.','Participar de um jantar festivo representando um estado diferente do seu.','Aplicar jogos e atividades típicas da sua região.','Visitar museus, centros culturais ou pontos históricos locais para conhecer o patrimônio da região.','Investigar lendas, histórias ou personagens do folclore brasileiro e dramatizá-los em esquetes no Fogo de Conselho.','Aplicar canções e danças típicas do Brasil.','Confeccionar artesanato típico de alguma região do Brasil.','Apresentar a cultura da sua cidade em um evento regional ou nacional, como feira das cidades ou noite folclórica.','Especialidade - Equivalente a 1 item variável']},
democracia:{nome:'11. Democracia', metaVar:2,
fixas:['Participar ativamente das decisões do Conselho de Patrulha, contribuindo com ideias, votando e assumindo responsabilidades, respeitando os resultados.','Participar ativamente das decisões da Assembleia de Tropa, contribuindo com ideias, votando e assumindo responsabilidades, respeitando os resultados.','Participar da eleição do monitor da patrulha e das decisões de encargos, respeitando os resultados.'],
variaveis:['Visitar a sede administrativa de qualquer um dos três poderes, e explicar a importância e as particularidades desta forma de governo, conhecendo a constituição e os símbolos nacionais, do estado e município.','Conhecer a estrutura do grupo escoteiro ou seção autônoma e participar de uma Assembleia da UEL.','Participar ativamente de um fórum de jovens do grupo escoteiro.','Aprender e compartilhar sobre a história do voto e da democracia no Brasil.','Especialidade - Equivalente a 1 item variável']},
comunidade:{nome:'12. Comunidade', metaVar:3,
fixas:['Identificar, sozinho ou em patrulha, uma necessidade da comunidade e planejar e executar uma ação comunitária.','Identificar os riscos de desastres naturais na comunidade e conhecer os hospitais e contatos de emergência, sabendo quando acionar cada um.'],
variaveis:['Aplicar o conhecimento adquirido nas especialidades em ações de serviço à comunidade.','Participar ativamente de pelo menos uma campanha de serviço e desenvolvimento comunitário organizadas pela UEL, distrito ou região.','Organizar uma oficina de brinquedos, doando os itens consertados para uma instituição que atende crianças carentes.','Colaborar em ações organizadas por outras instituições de serviço.','Especialidade - Equivalente a 1 item variável']},
valores:{nome:'13. Valores', metaVar:3,
fixas:['Avaliar, com seus companheiros de patrulha, a vivência da Promessa e Lei Escoteira.'],
variaveis:['Participar da avaliação da sua Progressão Pessoal e dos companheiros da patrulha.','Explicar o significado da Lei e da Promessa Escoteira aos novos membros da patrulha.','Auxiliar um companheiro de patrulha a realizar sua Promessa Escoteira.','Explicar aos novos membros da patrulha os significados da flor-de-lis e da Saudação Escoteira.','Conhecer e cantar o Hino Alerta.','Especialidade - Equivalente a 1 item variável']},
habitos:{nome:'14. Hábitos Saudáveis', metaVar:3,
fixas:['Planejar e executar um cardápio completo e saudável (café da manhã, almoço e jantar) para a patrulha em acampamento.','Conhecer e aplicar normas de limpeza no tratamento e conservação de alimentos nas atividades de patrulha.'],
variaveis:['Manter hábitos de higiene pessoal, utilizar o vestuário ou uniforme adequadamente, demonstrando aplicação correta dos distintivos.','Contribuir para manter a sede do grupo e canto de patrulha em ordem e em perfeito estado de conservação.','Montar um cronograma semanal, equilibrando estudos, responsabilidades e momentos de lazer.','Praticar uma atividade física regularmente.','Promover um piquenique com alimentos saudáveis com sua patrulha ou tropa.','Manter adequada rotina de sono e alimentação saudável.','Saber o que são as indicações de rótulos, o que são gorduras saturadas, conservantes, corantes além dos selos de advertência.','Arrumar e limpar seu quarto e contribuir nas rotinas da casa.','Especialidade - Equivalente a 1 item variável']},
saude_mental:{nome:'15. Saúde Mental', metaVar:2,
fixas:['Conhecer o conceito de Espaços Seguros e aplicá-los em todas as atividades de sua patrulha ou tropa.','Aprender a identificar sinais de tristeza ou isolamento em colegas e saber como oferecer apoio inicial, como conversar com respeito e buscar ajuda de um adulto de confiança.'],
variaveis:['Participar de uma atividade sobre a importância do autocuidado e da saúde mental.','Conduzir uma sessão de relaxamento como yoga, meditação, caminhadas silenciosas na natureza, alongamentos, entre outras, para sua patrulha ou tropa.','Organizar sua rotina de atividades semanais, considerando a importância do equilíbrio entre as atividades do mundo digital e real e realizar uma atividade de bem-estar offline.','Propor momentos de descontração com a família ao ar livre, evitando o uso da tecnologia e compartilhar como foi a experiência.','Participar com sua patrulha de uma atividade que promova o contato com seus sentidos e promova momentos de equilíbrio emocional como por exemplo: uma trilha sensorial, pintura livre, roda de canções, observação de céu ou fogueira etc.','Especialidade - Equivalente a 1 item variável']},
cuidado:{nome:'16. Cuidado com o Corpo', metaVar:4,
fixas:['Conhecer as ações iniciais em acidentes e como cuidar de: pequenos cortes; contusões; escoriações; queimaduras e picadas de animais peçonhentos.','Aplicar técnicas de bandagens e transporte de feridos.','Cuidar da segurança física e mental nas atividades escoteiras, respeitando os limites próprios e dos outros, e seguindo as orientações dos escotistas.'],
variaveis:['Conhecer as medidas do seu corpo (palmo, envergadura, passo simples e duplo) e aplicá-las durante uma excursão com sua patrulha.','Participar de uma atividade, oficina, palestra que trate dos malefícios dos seguintes assuntos: anorexia, bulimia, drogas, álcool, cigarro e cigarros eletrônicos.','Saber contato dos órgãos de emergência e saber como informar os sinais vitais e situação da vítima.','Participar de uma simulação de acidente e atuar em conjunto com a sua patrulha.','Proteger-se do sol e do frio durante as atividades, identificando casos de desidratação e insolação, e respeitar os limites do seu corpo.','Demonstrar como ajudar uma pessoa em casos de obstrução das vias aéreas e convulsões.','Conhecer os itens que compõem a caixa de primeiros socorros da patrulha e mantê-la organizada.','Saber agir em casos de hemorragia.','Especialidade - Equivalente a 1 item variável']},
vinculos:{nome:'17. Vínculos Saudáveis', metaVar:4,
fixas:['Realizar uma campanha para combater o bullying e cyberbullying para a comunidade.'],
variaveis:['Participar de jogos com a patrulha ou a tropa, respeitando as regras e seus participantes.','Organizar uma atividade de patrulha em sua casa ou na casa de um membro da patrulha.','Ensinar uma canção escoteira a outros escoteiros.','Ajudar outro membro da UEL a conquistar uma especialidade ou insígnias.','Propor metas para melhorar a convivência na vida na patrulha e na tropa, compreendendo como todos se sentem quanto a isso.','Participar de uma atividade entre diferentes grupos escoteiros ou atividade regional ou nacional.','Acolher os novos integrantes da patrulha.','Assumir tarefas domésticas para melhorar a convivência em casa.','Participar de uma atividade da tropa com a família ou responsáveis.','Convidar um colega da mesma faixa etária para participar de um Fogo de Conselho, integrado a sua patrulha e com o devido "Registro de Visitante".','Especialidade - Equivalente a 1 item variável']},
espiritualidade:{nome:'18. Espiritualidade', metaVar:4,
fixas:[],
variaveis:['Fazer reflexões espirituais rotineiras na tropa ou patrulha, ao ar livre.','Apresentar um pequeno relato à patrulha ou tropa sobre os ensinamentos de sua crença ou religião.','Auxiliar na realização de uma celebração de sua comunidade religiosa.','Celebrar sua crença ou religião regularmente.','Colaborar na organização de um culto interconfessional em uma atividade escoteira.','Participar de um momento de reflexão e conexão com um ambiente natural em que possa apreciar e agradecer a beleza do mundo natural.','Especialidade - Equivalente a 1 item variável']},
};
const BLOCO_IDS = Object.keys(BLOCOS);

  return { EIXOS: EIXOS, BLOCOS: BLOCOS, BLOCO_IDS: BLOCO_IDS };
})();

/* ---------- funções que index.html e tropa-senior.html usavam repetidas ---------- */
function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }
function urlComAuthFirebase(url) {
  if (typeof firebaseAuthToken === 'undefined' || !firebaseAuthToken) return url;
  return url + (url.indexOf('?') !== -1 ? '&' : '?') + 'auth=' + firebaseAuthToken;
}
// Se o Firebase recusar (401) por token vencido, renova o token e repete o pedido uma vez.
// Antes, só alguns caminhos faziam isso; os demais mostravam lista vazia como se os dados tivessem sumido.
(function () {
  if (typeof window === 'undefined' || window.__v2FetchAuth || !window.fetch) return; window.__v2FetchAuth = true;
  var orig = window.fetch.bind(window), emCurso = null;
  function lerSes() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function tokenAtual() { try { return typeof firebaseAuthToken !== 'undefined' ? firebaseAuthToken : null; } catch (e) { return null; } }
  function defineToken(t) { try { firebaseAuthToken = t; } catch (e) {} }
  function renovar(velho) {
    var s = lerSes();
    if (s.idToken && s.idToken !== velho && s.expiraEm > Date.now() + 60000) return Promise.resolve(s.idToken); // outra seção já renovou
    if (emCurso) return emCurso;
    emCurso = (async function () {
      try {
        var rt = (function () { try { return typeof firebaseRefreshToken !== 'undefined' ? firebaseRefreshToken : null; } catch (e) { return null; } })() || s.refreshToken;
        if (!rt) return null; var r = await renovarTokenSessao(rt); if (!r) return null;
        try { localStorage.setItem('chefeSessao', JSON.stringify(Object.assign({}, lerSes(), { idToken: r.idToken, refreshToken: r.refreshToken, expiraEm: Date.now() + 55 * 60 * 1000 }))); } catch (e) {}
        try { if (typeof firebaseRefreshToken !== 'undefined') firebaseRefreshToken = r.refreshToken; } catch (e) {}
        return r.idToken;
      } finally { setTimeout(function () { emCurso = null; }, 0); }
    })();
    return emCurso;
  }
  window.fetch = async function (u, opc) {
    var r = await orig(u, opc);
    if (r.status !== 401 || typeof u !== 'string' || u.indexOf('firebaseio.com/') < 0 || !/[?&]auth=/.test(u)) return r;
    var velho = (u.match(/[?&]auth=([^&]*)/) || [])[1], novo = await renovar(velho);
    if (!novo || novo === velho) return r;
    defineToken(novo);
    return orig(u.replace(/([?&]auth=)[^&]*/, '$1' + novo), opc);
  };
})();
async function renovarTokenSessao(refreshToken) {
  let resp;
  try { resp = await fetch('https://securetoken.googleapis.com/v1/token?key=' + window.V2_CONFIG.API_KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(refreshToken)
  }); } catch (e) { return null; } // sem internet: devolve null em vez de dar erro
  const data = await resp.json().catch(() => null);
  if (data && data.id_token) return { idToken: data.id_token, refreshToken: data.refresh_token };
  return null;
}

/* ---------- dados fixos (antes ficavam dentro de index.html e tropa-senior.html) ---------- */
window.V2_DADOS_ESC = (function () {
var JOVENS_BASE = ['miguel','sabrina','pedro','ivan','richard','anita','ashylley','sophiak','felipa','fernando','eduardo','larissa','safira','rafael','thaynara','sophiar','victor','maria','giovanna','sophiad'];
var JNOMES_PADRAO = {miguel:'Miguel Silva',sabrina:'Sabrina Sigmaringa',pedro:'Pedro Andrade',ivan:'Ivan Moraes',richard:'Richard Fonseca',anita:'Anita Gomes',ashylley:'Ashylley Santos',sophiak:'Sophia Khatuanian',felipa:'Felipa Almeida',fernando:'Fernando Santos',eduardo:'Eduardo Dias',larissa:'Larissa Souza',safira:'Safira Fonseca',rafael:'Rafael Cruz',thaynara:'Thaynara Santos',sophiar:'Sophia Rodrigues',victor:'Victor Silva',maria:'Maria Santos',giovanna:'Giovanna Souza',sophiad:'Sophia Diniz'};
  return { JOVENS_BASE: JOVENS_BASE, JNOMES_PADRAO: JNOMES_PADRAO };
})();

window.V2_DADOS_SR = (function () {
var BLOCKS = [
  {id:"criatividade",name:"Criatividade e Inovação",eixo:"hv",focus:true,semester:1,campOnly:false,minVariable:3,fixed:[{id:"f1",name:"Durante um acampamento, planejar e executar pioneirias inovadoras de médio ou grande porte"}],variable:[{id:"v1",name:"Organizar e conduzir Fogo de Conselho ou show de talentos para tropa, UEL ou comunidade"},{id:"v2",name:"Organizar uma noite cultural para a patrulha ou tropa"},{id:"v3",name:"Produzir curta metragem ou vídeo criativo sobre Escotismo"},{id:"v4",name:"Organizar apresentação artística ou cultural voltada à comunidade"},{id:"v5",name:"Planejar e realizar mostra sobre tema de interesse com registros variados para a tropa ou comunidade"},{id:"v6",name:"Participar de concursos culturais, literários ou artísticos locais representando a tropa"},{id:"v7",name:"Construir versão simplificada de horizonte artificial funcional com 2 eixos (arfagem e rolagem)"}],specialties:[{id:"s1",name:"Comunicações"}],insignias:[{id:"g1",name:"Inovadores de Impacto Sênior"}]},
  {id:"inteligencia",name:"Inteligência Emocional",eixo:"hv",focus:false,semester:0,campOnly:false,minVariable:4,fixed:[{id:"f1",name:"Reconhecer situações que comprometam integridade física ou emocional, sabendo como agir e a quem recorrer"},{id:"f2",name:"Praticar feedback construtivo durante atividades, expressando opiniões de forma assertiva e respeitosa"}],variable:[{id:"v1",name:"Identificar mudanças de emoção repentinas, equilibrando decisões e reações de forma respeitosa"},{id:"v2",name:"Envolver-se em atividades aventureiras com segurança, conhecendo limites e enfrentando medos"},{id:"v3",name:"Identificar situações de estresse ou desconforto e ferramentas para solucioná-las, respeitando limites"},{id:"v4",name:"Negociar responsabilidades familiares e pessoais de forma respeitosa e madura"},{id:"v5",name:"Conduzir dinâmicas de confiança e cooperação lidando com frustrações e celebrando conquistas coletivas"}],specialties:[],insignias:[]},
  {id:"aprendizagem",name:"Aprendizagem Contínua e Des. Vocacional",eixo:"hv",focus:false,semester:0,campOnly:false,minVariable:3,fixed:[{id:"f1",name:"Conquistar no Ramo Sênior uma especialidade sobre tema de interesse que seja conhecimento novo"}],variable:[{id:"v1",name:"Explorar áreas profissionais em Feira de Profissões ou entrevistando profissionais de interesse"},{id:"v2",name:"Engajar em voluntariado ou estágio em instituição de interesse para vivência prática e desenvolvimento"},{id:"v3",name:"Participar de palestras, workshops ou vivências de orientação vocacional e planejamento de carreira"},{id:"v4",name:"Organizar atividade para a patrulha ou tropa voltada para escolha vocacional"},{id:"v5",name:"Organizar oficina, curso ou palestra para a tropa sobre tema de interesse"},{id:"v6",name:"Participar de feiras, mostras ou eventos científicos/escolares apresentando trabalhos ou projetos"}],specialties:[{id:"s1",name:"Gastronomia"},{id:"s2",name:"Tecnologia"},{id:"s3",name:"Educação"},{id:"s4",name:"Idiomas"}],insignias:[{id:"g1",name:"Aprender Sênior"},{id:"g2",name:"Aeronauta"},{id:"g3",name:"Naval"}]},
  {id:"autonomia",name:"Autonomia e Liderança",eixo:"hv",focus:false,semester:0,campOnly:false,minVariable:4,fixed:[{id:"f1",name:"Conhecer material individual e de patrulha para diferentes tipos de excursão e saber organizá-lo na mochila"}],variable:[{id:"v1",name:"Participar ativamente do planejamento, execução e avaliação de atividades da patrulha, tropa ou equipe de interesse"},{id:"v2",name:"Desenvolver o planejamento orçamentário de uma atividade de patrulha, equipe de interesse ou tropa"},{id:"v3",name:"Utilizar transporte coletivo urbano para atividade externa de patrulha"},{id:"v4",name:"Implementar estratégia financeira para alcançar meta pessoal, compartilhando com a patrulha"},{id:"v5",name:"Planejar e executar projeto de captação de recursos para atividade escoteira ou projeto pessoal"},{id:"v6",name:"Assumir e desempenhar diferentes encargos na patrulha, sendo bem avaliado pelos companheiros"},{id:"v7",name:"Planejar e conduzir um grande jogo para a tropa com apoio da patrulha ou equipe de interesse"}],specialties:[{id:"s1",name:"Empreendedorismo e Negócios"},{id:"s2",name:"Finanças e Economia"},{id:"s3",name:"Liderança e Gestão"},{id:"s4",name:"Viagens"}],insignias:[]},
  {id:"consumo",name:"Consumo Responsável",eixo:"ma",focus:true,semester:2,campOnly:false,minVariable:4,fixed:[],variable:[{id:"v1",name:"Liderar separação de resíduos recicláveis e orgânicos em festa, comunidade ou eventos regionais/nacionais"},{id:"v2",name:"Visitar estação de tratamento de esgoto, aterro sanitário ou cooperativa de reciclagem e discutir questões ambientais"},{id:"v3",name:"Desenvolver projeto sobre descarte correto de materiais eletrônicos na UEL, comunidade ou escola"},{id:"v4",name:"Organizar oficina, debate ou workshop: Cruelty-free, Vegetarianismo, Upcycling, Obsolescência Programada ou Microplástico"},{id:"v5",name:"Em acampamento, executar receita com cascas, talos ou sobras de alimentos"},{id:"v6",name:"Organizar brechó beneficente ou feira de trocas em sua UEL ou comunidade"},{id:"v7",name:"Participar de visita a cooperativa de reciclagem ou projeto comunitário ligado à economia circular"}],specialties:[{id:"s1",name:"Agricultura Sustentável"}],insignias:[{id:"g1",name:"Reduzir, Reciclar, Reutilizar Sênior"}]},
  {id:"mudancas",name:"Mudanças Climáticas",eixo:"ma",focus:true,semester:1,campOnly:false,minVariable:4,fixed:[],variable:[{id:"v1",name:"Utilizar ferramentas de acompanhamento meteorológico para planejamento de atividades ao ar livre"},{id:"v2",name:"Desenvolver iniciativas ou projetos sobre mudanças climáticas e soluções sustentáveis"},{id:"v3",name:"Organizar com a patrulha atividade ecológica em área urbana, identificando problemas e propondo soluções"},{id:"v4",name:"Participar de clubes ou projetos voltados para sustentabilidade e mudanças climáticas"},{id:"v5",name:"Utilizar e promover transporte coletivo, bicicleta ou caminhada em atividade escoteira e meio de energia renovável"},{id:"v6",name:"Planejar e executar projeto comunitário de reaproveitamento de recursos naturais ou uso de energias renováveis"}],specialties:[{id:"s1",name:"Sustentabilidade"}],insignias:[{id:"g1",name:"Escoteiros pela Energia Solar Sênior"}]},
  {id:"preservacao",name:"Preservação da Biodiversidade",eixo:"ma",focus:true,semester:1,campOnly:false,minVariable:2,fixed:[{id:"f1",name:"Participar de atividade em Área de Proteção Ambiental, reconhecendo fauna, flora e bioma, identificando riscos e propondo soluções de preservação"}],variable:[{id:"v1",name:"Participar de eventos sobre preservação da biodiversidade organizados por ONGs, escolas ou parques naturais"},{id:"v2",name:"Colaborar em projeto ou ação promovido por alguma ONG ambiental"},{id:"v3",name:"Coletar e registrar dados sobre espécies locais, qualidade da água ou vegetação"},{id:"v4",name:"Organizar projeto: abrigos de animais silvestres, enriquecimento ambiental, reintegração ou preservação da fauna"},{id:"v5",name:"Organizar plantio de árvores nativas em parceria com órgãos ambientais ou ONGs"},{id:"v6",name:"Conduzir campanha de conscientização sobre preservação de fauna e flora em praças, escolas ou redes sociais"},{id:"v7",name:"Promover palestras ou oficinas à comunidade sobre redução de impactos ambientais e proteção da biodiversidade"}],specialties:[{id:"s1",name:"Natureza e Ciências Naturais"},{id:"s2",name:"Educação Ambiental"}],insignias:[{id:"g1",name:"Campeões da Natureza Sênior"}]},
  {id:"vida_ar",name:"Vida ao Ar Livre",eixo:"ma",focus:true,semester:1,campOnly:true,minVariable:5,fixed:[{id:"f1",name:"Montar campo de patrulha com pioneirias (mesa, canto do lenhador, pórtico) usando amarras adequadas"},{id:"f2",name:"Aplicar nós: direito, correr, lais de guia, volta do fiel, nó em oito, balso pelo seio, catau, volta do salteador e boca de lobo em acampamento"},{id:"f3",name:"Escolher local correto para a barraca, montar, desmontar e acondicionar — em acampamento de tropa ou patrulha"},{id:"f4",name:"Manusear ferramentas de corte e sapa com segurança, realizando reparos — em acampamento de tropa ou patrulha"},{id:"f5",name:"Preparar e executar ao menos 3 tipos de fogueiras para refeição mateira, zelando pela segurança em acampamento"},{id:"f6",name:"Planejar e realizar ao menos uma excursão de patrulha em ambiente natural"},{id:"f7",name:"Planejar e realizar ao menos um acampamento de patrulha com técnicas de campismo de baixo impacto"},{id:"f8",name:"Em atividade ao ar livre, orientar-se com carta topográfica/náutica e bússola usando métodos naturais e tecnológicos"}],variable:[{id:"v1",name:"Participar de um acampamento volante"},{id:"v2",name:"Selecionar corretamente materiais de campo para acampamento de patrulha"},{id:"v3",name:"Planejar e construir com a patrulha: barraca suspensa, torre de observação ou ponte"},{id:"v4",name:"Demonstrar conhecimento sobre processos de ancoragem e estiramento de cabos"},{id:"v5",name:"Utilizar formas de acondicionamento de alimentos e técnicas de purificação de água em acampamento"},{id:"v6",name:"Durante acampamento de patrulha ou tropa, pernoitar em abrigo natural"},{id:"v7",name:"Durante atividade aventureira, pernoitar em bivaque, abrigo natural ou ao relento"},{id:"v8",name:"Participar de rafting, canoagem, rapel, espeleologia, escalada, trekking ou mountain bike"},{id:"v9",name:"Participar de atividades aquáticas de exploração de corpos d'água naturais respeitando segurança"},{id:"v10",name:"Participar de acampamento de média (3-5 dias) ou longa (6-10 dias) duração organizado pela patrulha ou tropa"}],specialties:[{id:"s1",name:"Esportes de Aventura"},{id:"s2",name:"Ecoturismo"},{id:"s3",name:"Habilidades Escoteiras"}],insignias:[]},
  {id:"comunidade",name:"Comunidade",eixo:"pd",focus:true,semester:1,campOnly:false,minVariable:2,fixed:[{id:"f1",name:"Participar, sozinho ou em patrulha/equipe, de ao menos 10 horas de ação comunitária com instituições locais"},{id:"f2",name:"Capacitar-se em curso de entidade de referência (Defesa Civil, Cruz Vermelha, Bombeiros) para crises humanitárias"}],variable:[{id:"v1",name:"Identificar riscos de desastres naturais na comunidade, conhecer protocolos de segurança e atuar de acordo"},{id:"v2",name:"Planejar atividade comunitária: limpeza de praça, visita a instituição, revitalização de creche ou lar de idosos"},{id:"v3",name:"Criar uma biblioteca comunitária móvel com livros doados"},{id:"v4",name:"Organizar campanha de arrecadação (alimentos, roupas, livros) envolvendo diferentes setores da comunidade"},{id:"v5",name:"Representar a tropa em fóruns, conselhos ou encontros comunitários, contribuindo com ideias e propostas"},{id:"v6",name:"Promover ações de educação ambiental, saúde ou cidadania em parceria com outras instituições"}],specialties:[{id:"s1",name:"Desenvolvimento Comunitário"},{id:"s2",name:"Ações Humanitárias"},{id:"s3",name:"Inclusão e Acessibilidade"}],insignias:[{id:"g1",name:"Insígnia Desafio Comunitário"},{id:"g2",name:"Mensageiros da Paz Sênior"},{id:"g3",name:"Escoteiros do Mundo Sênior"}]},
  {id:"democracia",name:"Democracia",eixo:"pd",focus:true,semester:1,campOnly:false,minVariable:4,fixed:[{id:"f1",name:"Participar ativamente das decisões do Conselho de Patrulha, contribuindo, votando e assumindo responsabilidades"},{id:"f2",name:"Participar ativamente das decisões da Assembleia de Tropa, contribuindo, votando e assumindo responsabilidades"},{id:"f3",name:"Participar da eleição do monitor da patrulha e das decisões dos encargos, respeitando os resultados"}],variable:[{id:"v1",name:"Participar de Audiência Pública ou consultas populares promovidas pelo poder legislativo"},{id:"v2",name:"Emitir título de eleitor e, em ano eleitoral, pesquisar candidatos e propostas compreendendo processos democráticos"},{id:"v3",name:"Planejar e executar campanha para educar jovens sobre voto consciente e direitos do cidadão"},{id:"v4",name:"Participar de ao menos uma Assembleia do Grupo Escoteiro"},{id:"v5",name:"Participar ativamente de um Fórum de Grupo Escoteiro"},{id:"v6",name:"Participar de grêmio estudantil ou conferências de juventude"},{id:"v7",name:"Participar de atividade da seção (debates, estudos de caso ou júri simulado) de forma respeitosa e contributiva"},{id:"v8",name:"Participar de dinâmicas de mediação de conflitos, praticando escuta ativa e construção de consensos"}],specialties:[{id:"s1",name:"Equidade"},{id:"s2",name:"Políticas Públicas"}],insignias:[]},
  {id:"heranca",name:"Herança Cultural",eixo:"pd",focus:true,semester:2,campOnly:false,minVariable:5,fixed:[{id:"f1",name:"Conduzir a cerimônia de abertura de uma atividade de patrulha ou tropa"}],variable:[{id:"v1",name:"Organizar expedição com contato cultural: Povos originários, Comunidades quilombolas, Ribeirinhas ou Caiçaras"},{id:"v2",name:"Organizar recepção de membros do Movimento Escoteiro de outras localidades e apresentar pontos históricos da cidade"},{id:"v3",name:"Fazer tour explorando pontos históricos e culturais: centro cultural, biblioteca, mercado, feiras, museus, marcos históricos"},{id:"v4",name:"Identificar núcleos culturais da região e participar de atividades com eles"},{id:"v5",name:"Apresentar expressão artística da cultura popular brasileira em Fogo de Conselho"},{id:"v6",name:"Promover festival com música, poesia, dança e literatura típicas de uma região para o grupo ou comunidade"},{id:"v7",name:"Produzir com a patrulha peça de uso cotidiano utilizando técnicas de artesanato brasileiro"},{id:"v8",name:"Apresentar a cultura da cidade em evento regional, nacional ou internacional"}],specialties:[{id:"s1",name:"Cultura e Arte"}],insignias:[]},
  {id:"paz",name:"Promoção da Paz",eixo:"pd",focus:true,semester:2,campOnly:false,minVariable:5,fixed:[{id:"f1",name:"Participar de ação colaborativa sobre cultura de paz: Direitos Humanos, Diálogo Inter-religioso, Refugiados, Diversidades ou Inclusão"}],variable:[{id:"v1",name:"Organizar mesa redonda sobre: Idolatria, Torcidas organizadas, Tribos urbanas, Intolerância religiosa ou Xenofobia"},{id:"v2",name:"Participar de atividades que promovam a paz e compreensão entre as pessoas"},{id:"v3",name:"Participar com patrulha de atividade inter-religiosa, conhecendo tradições de fé e refletindo sobre diversidade espiritual"},{id:"v4",name:"Participar de simulação das Nações Unidas debatendo questões globais sobre direitos humanos"},{id:"v5",name:"Organizar e realizar atividade com outra unidade escoteira, refletindo sobre fraternidade mundial escoteira"},{id:"v6",name:"Organizar \"Jantar Internacional\" apresentando culinária, trajes, músicas e Escotismo de diferentes países"},{id:"v7",name:"Participar de atividades e jogos ou ação de solidariedade com jovens da comunidade em local religioso ou espiritual"},{id:"v8",name:"Desenvolver momento inter-religioso na seção, grupo escoteiro ou comunidade"}],specialties:[{id:"s1",name:"Direitos Humanos"},{id:"s2",name:"Diversidades"}],insignias:[{id:"g1",name:"Lusofonia Sênior"},{id:"g2",name:"Cone Sul Sênior"}]},
  {id:"valores",name:"Valores",eixo:"pd",focus:false,semester:0,campOnly:false,minVariable:2,fixed:[{id:"f1",name:"Avaliar com os pares a vivência da Promessa e da Lei Escoteira e realizar o Compromisso Sênior"}],variable:[{id:"v1",name:"Participar da avaliação da sua Progressão Pessoal e dos companheiros em patrulha"},{id:"v2",name:"Explicar o significado da Lei e da Promessa Escoteiras aos novos membros da patrulha"},{id:"v3",name:"Auxiliar um companheiro de patrulha a realizar seu Compromisso Sênior"},{id:"v4",name:"Participar de debate de casos reais ou situações sociais analisando-os à luz dos valores escoteiros"}],specialties:[],insignias:[]},
  {id:"cuidado",name:"Cuidado com o Corpo",eixo:"sb",focus:true,semester:2,campOnly:false,minVariable:3,fixed:[{id:"f1",name:"Capacitar-se em primeiros socorros: cortes, contusões, queimaduras, picadas, hemorragias, fraturas, RCP, AVC, engasgo e emergências"},{id:"f2",name:"Nas atividades da patrulha ou tropa, identificar condutas de risco à saúde física e mental e propor medidas de mitigação"}],variable:[{id:"v1",name:"Experimentar atividades físicas ou modalidades esportivas diversas (coletivas, individuais, adaptadas) e refletir sobre a experiência"},{id:"v2",name:"Pesquisar sobre saúde física e mental na juventude e apresentar propostas à tropa para melhorar hábitos"},{id:"v3",name:"Conduzir oficinas ou jogos inclusivos que valorizem a diversidade de habilidades físicas do grupo"},{id:"v4",name:"Participar de workshop sobre: Perigos de anabolizantes, drogas, álcool, tabaco, cigarro eletrônico ou Distúrbios Alimentares"},{id:"v5",name:"Organizar o material de primeiros socorros da patrulha para diferentes atividades"},{id:"v6",name:"Participar de workshop ou atividade relacionada à prevenção de IST (Infecções Sexualmente Transmissíveis)"}],specialties:[{id:"s1",name:"Saúde"}],insignias:[]},
  {id:"espiritualidade",name:"Espiritualidade",eixo:"sb",focus:true,semester:2,campOnly:false,minVariable:3,fixed:[],variable:[{id:"v1",name:"Conduzir momentos de silêncio, oração ou meditação em atividades da tropa, valorizando diversidade espiritual"},{id:"v2",name:"Participar de projetos e atividades para conhecer, atuar e dialogar com jovens de diferentes crenças e opções de fé"},{id:"v3",name:"Colaborar em celebrações religiosas ou outras expressões de fé e espiritualidade da comunidade"},{id:"v4",name:"Organizar momento de reflexão e conexão com ambiente natural: banho de floresta, dia da gratidão, artes ou culto"}],specialties:[],insignias:[]},
  {id:"habitos",name:"Hábitos Saudáveis",eixo:"sb",focus:true,semester:1,campOnly:false,minVariable:2,fixed:[{id:"f1",name:"Planejar cardápio de acampamento para a patrulha priorizando alimentação sustentável e redução de resíduos, avaliando resultados"},{id:"f2",name:"Praticar atividades físicas regularmente"}],variable:[{id:"v1",name:"Manter o canto da patrulha limpo e organizado, colaborando com a limpeza da sede"},{id:"v2",name:"Planejar e realizar almoço ou jantar equilibrado e saudável para a patrulha, elaborando cardápio e avaliando"},{id:"v3",name:"Praticar meditação, yoga ou técnicas de relaxamento na natureza"},{id:"v4",name:"Elaborar plano pessoal de hábitos saudáveis e avaliar seu cumprimento ao longo do ciclo"},{id:"v5",name:"Demonstrar manter rotina de cuidado com ambiente doméstico, com autonomia e cooperação nas responsabilidades"}],specialties:[{id:"s1",name:"Esportes"},{id:"s2",name:"Educação Alimentar e Nutricional"}],insignias:[]},
  {id:"saude_mental",name:"Saúde Mental",eixo:"sb",focus:false,semester:0,campOnly:false,minVariable:3,fixed:[{id:"f1",name:"Buscar informações sobre Espaços Seguros no Movimento Escoteiro e promover seus conceitos em todas as atividades"},{id:"f2",name:"Reconhecer sinais de estresse, ansiedade ou tristeza em colegas e praticar primeiros socorros em saúde mental"}],variable:[{id:"v1",name:"Realizar com patrulha campanha de saúde mental como Setembro Amarelo ou Janeiro Branco"},{id:"v2",name:"Desenvolver hábitos e atividades para aliviar tensão do dia a dia, proporcionando bem-estar e equilíbrio"},{id:"v3",name:"Convidar profissionais de saúde e saúde mental para falar sobre o assunto na tropa"},{id:"v4",name:"Organizar rotina de atividades mensais equilibrando mundo digital e real, incluindo atividade offline"},{id:"v5",name:"Utilizar técnicas de auto expressão e contato com emoções: Mindfulness, meditação, terapia, teatro ou dança"}],specialties:[{id:"s1",name:"Saúde Mental e Bem-estar Emocional"},{id:"s2",name:"Hobbies e Lazer"}],insignias:[]},
  {id:"vinculos",name:"Vínculos Saudáveis",eixo:"sb",focus:false,semester:0,campOnly:false,minVariable:3,fixed:[{id:"f1",name:"Identificar e discutir com patrulha manifestações de bullying e cyberbullying, elaborando e implementando estratégias de prevenção"}],variable:[{id:"v1",name:"Promover encontro social reunindo jovens de diferentes realidades, criando ambiente de convivência e respeito à diversidade"},{id:"v2",name:"Realizar roda de conversa sobre confiança, respeito e equilíbrio nas relações"},{id:"v3",name:"Engajar em equipe de interesse para planejar e executar projetos, fortalecendo vínculos positivos no grupo"},{id:"v4",name:"Promover reuniões regulares na patrulha com espaços de escuta e apoio, incentivando empatia e soluções conjuntas"},{id:"v5",name:"Assumir responsabilidades no ambiente familiar, contribuindo com tarefas e promovendo diálogo respeitoso"},{id:"v6",name:"Convidar colega da mesma faixa etária para participar de Fogo de Conselho com Registro de Visitante"}],specialties:[{id:"s1",name:"Saúde Sexual e Reprodutiva"}],insignias:[]}
];;

var EIXOS = {
  hv:{label:'Habilidades para a Vida',icon:'⚙',color:'--hv',border:'--hv-b',text:'--hv-t',blockIds:['aprendizagem','autonomia','criatividade','inteligencia']},
  ma:{label:'Meio Ambiente',icon:'🌿',color:'--ma',border:'--ma-b',text:'--ma-t',blockIds:['consumo','mudancas','preservacao','vida_ar']},
  pd:{label:'Paz e Desenvolvimento',icon:'🕊',color:'--pd',border:'--pd-b',text:'--pd-t',blockIds:['comunidade','democracia','heranca','paz','valores']},
  sb:{label:'Saúde e Bem-estar',icon:'💪',color:'--sb',border:'--sb-b',text:'--sb-t',blockIds:['cuidado','espiritualidade','habitos','saude_mental','vinculos']},
};

var CAL_2S26 = [
  {n:1,dia:'01',mes:'AGO',tipo:'planejar',fmt:'T',blocos:'',comp:'',
   txt:'Boas-vindas e abertura do ciclo: apresentação do plano de 1 ano, ratificação dos blocos-foco, distribuição de encargos. Cerimônia de Passagem da Isis <em>(a definir — antes de 06/08)</em>.',special:''},
  {n:2,dia:'08',mes:'AGO',tipo:'normal',fmt:'T',blocos:'Preservação da Biodiversidade',comp:'1º Compromisso Sênior',
   txt:'Bloco Preservação da Biodiversidade: coleta de dados sobre espécies locais e planejamento de visita à APA.',special:''},
  {n:3,dia:'15',mes:'AGO',tipo:'normal',fmt:'T',blocos:'Democracia',comp:'2º Compromisso Sênior',
   txt:'Bloco Democracia: Conselho de Patrulha, Assembleia de Tropa e eleição de encargos (Ações Fixas obrigatórias).',special:''},
  {n:4,dia:'22',mes:'AGO',tipo:'normal',fmt:'T',blocos:'Democracia + Comunidade',comp:'3º Compromisso Sênior',
   txt:'Bloco Democracia: dinâmicas de mediação e debate sobre voto consciente. Início do bloco Comunidade: identificação de necessidades comunitárias.',special:''},
  {n:5,dia:'29–30',mes:'AGO',tipo:'pernoite',fmt:'PN',blocos:'',comp:'4º Compromisso Sênior',
   txt:'ENDURO DISTRITAL SÊNIOR (sáb + dom — 1º pernoite). Atividade de aventura e resistência com outras unidades do distrito.',special:'enduro'},
  {n:6,dia:'05',mes:'SET',tipo:'normal',fmt:'T',blocos:'Comunidade',comp:'5º Compromisso Sênior',
   txt:'Bloco Comunidade: planejamento e início das 10h de ação comunitária. Contato com entidade de referência para capacitação.',special:''},
  {n:7,dia:'12',mes:'SET',tipo:'normal',fmt:'T',blocos:'',comp:'',
   txt:'RADICAL DAY DISTRITAL. Atividade radical e aventureira promovida pelo distrito.',special:'radical'},
  {n:8,dia:'19',mes:'SET',tipo:'normal',fmt:'T',blocos:'Preservação da Biodiversidade',comp:'',
   txt:'Bloco Preservação da Biodiversidade: visita à Área de Proteção Ambiental (Ação Fixa) e atividade com ONG ambiental.',special:''},
  {n:9,dia:'26',mes:'SET',tipo:'normal',fmt:'T',blocos:'Mudanças Climáticas',comp:'',
   txt:'Bloco Mudanças Climáticas: ferramentas meteorológicas, debate sobre impactos e soluções sustentáveis.',special:''},
  {n:10,dia:'03',mes:'OUT',tipo:'normal',fmt:'T',blocos:'Hábitos Saudáveis + Mudanças Climáticas',comp:'',
   txt:'Bloco Hábitos Saudáveis: planejamento de cardápio sustentável (Ação Fixa) + atividades físicas. Bloco Mudanças Climáticas: atividade ecológica urbana.',special:''},
  {n:11,dia:'10',mes:'OUT',tipo:'normal',fmt:'T',blocos:'Hábitos Saudáveis + Criatividade e Inovação',comp:'',
   txt:'Bloco Hábitos Saudáveis: avaliação de hábitos. Início do Bloco Criatividade e Inovação: noite cultural ou mostra de interesse.',special:''},
  {n:12,dia:'17',mes:'OUT',tipo:'normal',fmt:'T',blocos:'Criatividade e Inovação',comp:'',
   txt:'Bloco Criatividade e Inovação: fogo de conselho criativo, show de talentos ou produção de vídeo.',special:''},
  {n:13,dia:'24',mes:'OUT',tipo:'normal',fmt:'T',blocos:'Comunidade + Mudanças Climáticas',comp:'',
   txt:'Bloco Comunidade: conclusão das 10h de ação comunitária + capacitação para crises humanitárias. Bloco Mudanças Climáticas: projeto de reaproveitamento.',special:''},
  {n:'—',dia:'31',mes:'OUT',tipo:'sem',fmt:'',blocos:'',comp:'',
   txt:'Sem atividade — chefia em curso (30/10/2026).',special:'sem'},
  {n:14,dia:'07',mes:'NOV',tipo:'normal',fmt:'T',blocos:'Democracia + Hábitos Saudáveis',comp:'',
   txt:'Bloco Democracia: atividades da seção e assembleia/fórum do grupo. Bloco Hábitos Saudáveis: plano de hábitos pessoais.',special:''},
  {n:15,dia:'14',mes:'NOV',tipo:'normal',fmt:'T',blocos:'',comp:'',
   txt:'Preparação e planejamento final do Acampamento de Grupo. Conselho de Patrulha + revisão de pendências dos blocos.',special:''},
  {n:'⛺',dia:'20–22',mes:'NOV',tipo:'pernoite',fmt:'PN',blocos:'Vida ao Ar Livre',comp:'',
   txt:'ACAMPAMENTO DE GRUPO: Bloco Vida ao Ar Livre concluído integralmente. Todas as 8 Ações Fixas e mínimo de 5 Variáveis realizadas neste acampamento de 3 dias.',special:'camp'},
  {n:16,dia:'28',mes:'NOV',tipo:'avaliar',fmt:'Av',blocos:'',comp:'',
   txt:'Avaliação do 2S2026: o que funcionou, o que melhorar. Celebração das conquistas. Insumos para o 1S2027.',special:''},
];

var CAL_1S27 = [
  {n:1,dia:'06',mes:'FEV',tipo:'planejar',fmt:'T',blocos:'',comp:'',
   txt:'Abertura do 1S2027: revisão das conquistas do semestre anterior, planejamento do ciclo e distribuição de encargos.',special:''},
  {n:2,dia:'13',mes:'FEV',tipo:'normal',fmt:'T',blocos:'Mudanças Climáticas',comp:'',
   txt:'Bloco 8 — Mudanças Climáticas: ferramentas meteorológicas + debate sobre impactos climáticos.',special:''},
  {n:3,dia:'20',mes:'FEV',tipo:'normal',fmt:'T',blocos:'Mudanças Climáticas',comp:'',
   txt:'Bloco 8 — Mudanças Climáticas: atividade ecológica urbana + projeto de reaproveitamento.',special:''},
  {n:4,dia:'27',mes:'FEV',tipo:'normal',fmt:'T',blocos:'Preservação da Biodiversidade',comp:'',
   txt:'Bloco 9 — Preservação da Biodiversidade: colaboração com ONG ambiental + coleta de dados.',special:''},
  {n:5,dia:'06',mes:'MAR',tipo:'normal',fmt:'T',blocos:'Preservação da Biodiversidade',comp:'',
   txt:'Bloco 9 — Preservação da Biodiversidade: visita à APA (Ação Fixa) + plantio de árvores.',special:''},
  {n:6,dia:'13',mes:'MAR',tipo:'normal',fmt:'T',blocos:'Preservação da Biodiversidade',comp:'',
   txt:'Bloco 9 — Preservação da Biodiversidade: campanha de conscientização ou palestra.',special:''},
  {n:7,dia:'20',mes:'MAR',tipo:'normal',fmt:'T',blocos:'Democracia',comp:'',
   txt:'Bloco 10 — Democracia: debate democrático + atividade sobre participação cidadã.',special:''},
  {n:8,dia:'27',mes:'MAR',tipo:'normal',fmt:'T',blocos:'Democracia',comp:'',
   txt:'Bloco 10 — Democracia: campanha educativa + visita a espaço de representação pública.',special:''},
  {n:9,dia:'03',mes:'ABR',tipo:'normal',fmt:'T',blocos:'Hábitos Saudáveis',comp:'',
   txt:'Bloco 11 — Hábitos Saudáveis: Primeiros Socorros + planejamento de cardápio saudável (Ação Fixa).',special:''},
  {n:10,dia:'10',mes:'ABR',tipo:'normal',fmt:'T',blocos:'Hábitos Saudáveis',comp:'',
   txt:'Bloco 11 — Hábitos Saudáveis: circuito físico (Ação Fixa) + meditação e plano de hábitos.',special:''},
  {n:11,dia:'17',mes:'ABR',tipo:'normal',fmt:'T',blocos:'Hábitos Saudáveis',comp:'',
   txt:'Bloco 11 — Hábitos Saudáveis: atividades físicas variadas + higiene em campo.',special:''},
  {n:12,dia:'24',mes:'ABR',tipo:'leve',fmt:'T',blocos:'',comp:'',
   txt:'Atividade leve de patrulha: Conselho de Patrulha + revisão de pendências dos blocos do ciclo.',special:''},
  {n:13,dia:'01',mes:'MAI',tipo:'normal',fmt:'T',blocos:'',comp:'',
   txt:'Semana de finalização de pendências: ações variáveis que faltam para completar blocos de Paulo e Thauany.',special:''},
  {n:14,dia:'08',mes:'MAI',tipo:'normal',fmt:'T',blocos:'',comp:'',
   txt:'Avaliação individual de progressão + autoavaliação de Paulo e Thauany com a Corte de Honra.',special:''},
  {n:15,dia:'15',mes:'MAI',tipo:'normal',fmt:'T',blocos:'',comp:'',
   txt:'Atividade de patrulha + preparação da Cerimônia de Passagem de Paulo e Thauany.',special:''},
  {n:'🏆',dia:'MAI/',mes:'JUN',tipo:'avaliar',fmt:'Esp',blocos:'',comp:'',
   txt:'CERIMÔNIA DE PASSAGEM — Paulo e Thauany: Reconhecimento de Escoteiro da Pátria + passagem para o Ramo Pioneiro. Data exata a definir conforme conclusão dos 18 blocos.',special:'cerimonia'},
  {n:16,dia:'JUN',mes:'2027',tipo:'avaliar',fmt:'Av',blocos:'',comp:'',
   txt:'Avaliação final do 1S2027 + encerramento do ciclo de 1 ano. Planejamento do 2S2027.',special:''},
];

var DEFAULT_YOUTH = [
  {id:'paulo',   name:'Paulo Soares Semedo dos Santos',             born:'2009-07-28', role:'',             archived:false, color:'#6D1026'},
  {id:'isis',    name:'Isis Oliveira Cavalcante do Nascimento',     born:'2008-08-06', role:'Fora do ciclo', archived:false, color:'#888888'},
  {id:'clara',   name:'Clara Garcia Santos',                        born:'2010-02-15', role:'',             archived:false, color:'#2D6E3E'},
  {id:'thauany', name:'Thauany Nascimento',                         born:'2009-05-24', role:'Monitora',      archived:false, color:'#1B3B6F'},
  {id:'matheus', name:'Matheus Gomes dos Reis',                     born:'2010-09-13', role:'Submonitor',    archived:false, color:'#6A1B9A'},
];

var SEMESTRES_SR = [
  { key: '2s26', titulo: '2º Semestre 2026', periodo: '01/08/2026 → 28/11/2026', cor1: '#6D1026', cor2: '#9C1B3A', origem: true,
    especiais: [
      { icone: '⚡', destaque: '22-23/ago:', texto: 'Enduro Distrital Sênior' },
      { icone: '⚠', destaque: '31/out:', texto: 'Sem atividade (chefia em curso 30/10)' },
      { icone: '⛺', destaque: '20-22/nov:', texto: 'Acampamento de Grupo — Bloco 7 (Vida ao Ar Livre) concluído integralmente' }
    ]
  },
  { key: '1s27', titulo: '1º Semestre 2027', periodo: 'fev/2027 → jun/2027', cor1: '#1B3B6F', cor2: '#2A5298', origem: true,
    especiais: [
      { icone: '🏆', destaque: 'Mai/Jun 2027:', texto: 'Cerimônia de Passagem de Paulo e Thauany — Reconhecimento de Escoteiro da Pátria + passagem para o Ramo Pioneiro' }
    ]
  }
];

var METAS_SR = {
  '2s26': [
    { icone: '⭐', texto: 'Paulo: alcança Azimute (blocos 11→12: Consumo + Comunidade)' },
    { icone: '⭐', texto: 'Thauany: alcança Azimute (blocos 12→15)' }
  ],
  '1s27': [
    { icone: '🏆', texto: 'Paulo: 18 blocos — Reconhecimento de Escoteiro da Pátria' },
    { icone: '🏆', texto: 'Thauany: 18 blocos — Reconhecimento de Escoteiro da Pátria' }
  ]
};
  return { BLOCKS: BLOCKS, EIXOS: EIXOS, CAL_2S26: CAL_2S26, CAL_1S27: CAL_1S27, DEFAULT_YOUTH: DEFAULT_YOUTH, SEMESTRES_SR: SEMESTRES_SR, METAS_SR: METAS_SR };
})();

/* ============================================================
   Almoxarifado — módulo único para todas as seções (Escoteira, Sênior e as próximas).
   Uso: V2_ALMOX.montar({ secao:'escoteira', nomeTropa:'Escoteira', outraTropa:'Sênior', container:'pagina-almoxarifado' })
        V2_ALMOX.abrir()   // recarrega do banco e desenha
   Os itens ficam em /almoxarifado (compartilhados entre seções); as categorias em /almoxarifado/_config/categorias.
   ============================================================ */
window.V2_ALMOX = (function () {
  var BASE = (window.V2_CONFIG || {}).DB_URL + '/almoxarifado';
  var PADRAO = {
    camping:     { label: 'Camping',     emoji: '⛺', color: '#2196F3' },
    jogos:       { label: 'Jogos',       emoji: '🎯', color: '#FF9800' },
    escritorio:  { label: 'Escritório',  emoji: '📎', color: '#9C27B0' },
    distintivos: { label: 'Distintivos', emoji: '🏅', color: '#4CAF50' }
  };
  var EMOJIS_SUG = ['⛺','🎯','📎','🏅','🔦','🧭','🪢','🔪','🍳','🎒','📚','🎵','🩹','🧰','🎨','🔥','🪵','⚽','🧵','💧','🚩','🎪'];

  var NOMES = { escoteira: 'Escoteira', senior: 'Sênior', alcateia: 'Alcateia', cla: 'Clã Pioneiro', diretoria: 'Diretoria' };
  var cfg = null, itens = {}, TIPOS = JSON.parse(JSON.stringify(PADRAO)), chipAtivo = '', modo = 'estoque', emojiFoco = null;

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  var SEC_ALMOX = [['alcateia','🐺','Alcateia'],['escoteira',window.icoRamo('escoteira'),'Escoteira'],['senior',window.icoRamo('senior'),'Sênior'],['cla',window.icoRamo('cla'),'Clã Pioneiro']];
  function donoDe(it) { return (it && it.tropa) || cfg.secao; }
  // seções (além da dona) que enxergam o item. compartilhado===true sem lista = formato antigo: todas.
  function compartilhadoCom(it) {
    var dono = donoDe(it);
    if (Array.isArray(it.compartilhadoCom)) return it.compartilhadoCom.filter(function (s) { return s !== dono; });
    return it.compartilhado === true ? SEC_ALMOX.map(function (s) { return s[0]; }).filter(function (s) { return s !== dono; }) : [];
  }
  function chipsCompartilhar(dono, marcadas, idGrupo) {
    return '<div class="almo-opt-grupo" id="' + idGrupo + '">' + SEC_ALMOX.map(function (s) {
      if (s[0] === dono) return '<button type="button" class="almo-opt ativo" disabled style="opacity:.65;cursor:default;" title="Seção dona do item">' + s[1] + ' ' + s[2] + ' · dona</button>';
      return '<button type="button" class="almo-opt' + (marcadas.indexOf(s[0]) >= 0 ? ' ativo' : '') + '" data-sec="' + s[0] + '" onclick="this.classList.toggle(\'ativo\')">' + s[1] + ' ' + s[2] + '</button>';
    }).join('') + '</div>';
  }
  // só a seção dona do item e a Diretoria editam; as demais apenas veem
  function podeEditar(it) { return !soLeitura() && (cfg.secao === 'diretoria' || donoDe(it) === cfg.secao); }
  function lerChips(idGrupo) {
    return Array.prototype.map.call(document.querySelectorAll('#' + idGrupo + ' .almo-opt.ativo:not([disabled])'), function (b) { return b.dataset.sec; });
  }
  function rotuloComp() { return cfg.rotuloComp ? esc(cfg.rotuloComp) : 'Compartilhado com ' + esc(cfg.outraTropa); }
  function subComp() { return cfg.subComp ? esc(cfg.subComp) : 'Aparece nos dois painéis'; }
  function soLeitura() { return !!(cfg && cfg.somenteLeitura && cfg.somenteLeitura()); }
  function chaveForm() { return 'almoFormAberto' + (cfg.secao === 'escoteira' ? 'Esc' : cfg.secao === 'senior' ? 'Sr' : cfg.secao); }
  function url(sub) { return urlComAuthFirebase(BASE + (sub || '') + '.json'); }

  function injetarCss() {
    if ($('v2AlmoxCss')) return;
    var p = cfg.padX || 14;
    var st = document.createElement('style');
    st.id = 'v2AlmoxCss';
    st.textContent = [
      '.almo-section{padding:12px ' + p + 'px 0;}',
      '.almo-titulo{font-size:16px;font-weight:800;color:var(--vinho);margin-bottom:2px;}',
      '.almo-sub{font-size:11px;color:var(--muted);margin-bottom:0;}',
      '.almo-form-card{background:var(--card);border-radius:var(--r);box-shadow:var(--shadow);padding:14px;}',
      '.almo-form-titulo{font-size:12px;font-weight:800;color:var(--text);margin-bottom:10px;}',
      '.almo-campo-label{font-size:10px;font-weight:700;color:var(--muted);margin-bottom:3px;display:block;}',
      '.almo-input{width:100%;box-sizing:border-box;padding:9px 10px;border:1.5px solid var(--border);border-radius:10px;font-size:13px;background:var(--card);color:var(--text);outline:none;}',
      '.almo-input:focus{border-color:var(--vinho);}',
      '.almo-form-grid{display:grid;grid-template-columns:1fr 90px;gap:8px;margin:8px 0;}',
      '.almo-select{width:100%;box-sizing:border-box;padding:9px 8px;border:1.5px solid var(--border);border-radius:10px;font-size:13px;background:var(--card);color:var(--text);outline:none;-webkit-appearance:none;appearance:none;cursor:pointer;}',
      '.almo-select:focus{border-color:var(--vinho);}',
      '.almo-opt-grupo{display:flex;flex-wrap:wrap;gap:6px;}',
      '.almo-opt{padding:8px 12px;border:1.5px solid var(--border);border-radius:20px;background:var(--card);color:var(--text);font-size:12px;font-weight:700;cursor:pointer;}',
      '.almo-opt.ativo{border-color:var(--vinho);color:var(--vinho);box-shadow:inset 0 0 0 1px var(--vinho);}',
      '.almo-cat-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;}',
      '.almo-cat-box{background:var(--card);color:var(--text);border-radius:8px;padding:16px;width:100%;max-width:560px;max-height:88vh;overflow-y:auto;box-shadow:0 10px 40px rgba(0,0,0,.4);}',
      '.almo-cat-linha{display:flex;align-items:center;gap:6px;margin:8px 0;}',
      '.almo-cat-linha .almo-cat-emoji{width:54px;flex:none;text-align:center;font-size:18px;padding:7px 4px;}',
      '.almo-cat-linha .almo-cat-nome{flex:1;min-width:0;}',
      '.almo-cat-linha input[type=color]{width:42px;height:38px;padding:2px;border:1.5px solid var(--border);border-radius:10px;background:var(--card);cursor:pointer;flex:none;}',
      '.almo-cat-sug{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 2px;}',
      '.almo-cat-sug button{border:1.5px solid var(--border);background:var(--card);border-radius:8px;font-size:18px;padding:3px 6px;cursor:pointer;}',
      '.almo-cat-acoes{display:flex;gap:8px;margin-top:14px;}',
      '.almo-cat-acoes button{flex:1;padding:11px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;border:1.5px solid var(--border);background:var(--card);color:var(--text);}',
      '.almo-cat-acoes button.principal{background:var(--vinho);color:#fff;border-color:var(--vinho);}',
      '.almo-select{color-scheme:light;}',
      '.almo-select option{background:#fff !important;color:#222 !important;}',
      '.almo-toggle-row{display:flex;align-items:center;gap:10px;margin:10px 0;}',
      '.almo-toggle-lbl-wrap{flex:1;}',
      '.almo-toggle-lbl{font-size:12px;font-weight:600;color:var(--text);display:block;}',
      '.almo-toggle-sub{font-size:10px;color:var(--muted);}',
      '.almo-toggle{position:relative;width:40px;height:22px;flex-shrink:0;}',
      '.almo-toggle input{opacity:0;width:0;height:0;position:absolute;}',
      '.almo-toggle-slider{position:absolute;inset:0;background:#ccc;border-radius:22px;transition:.3s;cursor:pointer;}',
      '.almo-toggle input:checked+.almo-toggle-slider{background:var(--vinho);}',
      '.almo-toggle-slider:before{content:\'\';position:absolute;width:16px;height:16px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.3s;}',
      '.almo-toggle input:checked+.almo-toggle-slider:before{transform:translateX(18px);}',
      '.almo-btn-add{width:100%;padding:11px;border:none;border-radius:10px;background:var(--vinho);color:#fff;font-size:13px;font-weight:700;cursor:pointer;margin-top:4px;}',
      '.almo-chips-wrap{display:flex;gap:6px;overflow-x:auto;padding:8px ' + p + 'px 2px;scrollbar-width:none;}',
      '.almo-chips-wrap::-webkit-scrollbar{display:none;}',
      '.almo-chip{padding:6px 13px;border-radius:22px;border:1.5px solid var(--border);font-size:11px;font-weight:700;background:var(--card);color:var(--muted);cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '.almo-chip.ativo{border-color:var(--vinho);color:var(--vinho);}',
      '.almo-busca-wrap-a{position:relative;margin:6px ' + p + 'px 6px;}',
      '.almo-busca-input-a{width:100%;box-sizing:border-box;padding:9px 36px 9px 38px;border:1.5px solid var(--border);border-radius:22px;font-size:13px;background:var(--card);color:var(--text);outline:none;}',
      '.almo-busca-input-a:focus{border-color:var(--vinho);}',
      '.almo-busca-icon-a{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:13px;pointer-events:none;}',
      '.almo-busca-clear-a{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;font-size:15px;cursor:pointer;color:var(--muted);padding:2px;display:none;}',
      '.almo-chart-card{background:var(--card);border-radius:var(--r);box-shadow:var(--shadow);padding:14px;margin:10px ' + p + 'px 0;}',
      '.almo-chart-titulo{font-size:10px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;}',
      '.almo-chart-row{display:flex;align-items:center;gap:8px;margin-bottom:7px;}',
      '.almo-chart-label{font-size:11px;color:var(--text);width:88px;flex-shrink:0;white-space:nowrap;}',
      '.almo-chart-track{flex:1;height:16px;background:var(--border);border-radius:8px;overflow:hidden;}',
      '.almo-chart-bar{height:100%;border-radius:8px;transition:width .5s ease;min-width:4px;}',
      '.almo-chart-val{font-size:11px;font-weight:800;color:var(--muted);width:24px;text-align:right;flex-shrink:0;}',
      '.almo-lista-wrap{padding:10px ' + p + 'px 0;}',
      '.almo-lista-count{font-size:10px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.4px;margin-bottom:7px;}',
      '.almo-item{background:var(--card);border-radius:var(--r);box-shadow:var(--shadow);padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;gap:9px;}',
      '.almo-item-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}',
      '.almo-item-body{flex:1;min-width:0;}',
      '.almo-item-nome{font-size:13px;font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.almo-item-badges{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px;}',
      '.almo-badge{font-size:9px;font-weight:800;padding:2px 7px;border-radius:9px;white-space:nowrap;}',
      '.almo-badge-comp{background:#E8F5E9;color:#2E7D32;}',
      '.almo-badge-ind{background:#FFF8E1;color:#F57F17;}',
      '.almo-qtd-row{display:flex;align-items:center;gap:4px;flex-shrink:0;}',
      '.almo-qtd-btn{width:26px;height:26px;border:1.5px solid var(--border);border-radius:50%;background:var(--card);color:var(--text);font-size:17px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;line-height:1;}',
      '.almo-qtd-val{font-size:14px;font-weight:800;color:var(--text);min-width:26px;text-align:center;}',
      '.almo-del-btn{background:none;border:none;font-size:15px;cursor:pointer;color:var(--muted);padding:4px;flex-shrink:0;opacity:.7;}',
      '.almo-del-btn:active{opacity:1;}',
      '.almo-vazio{text-align:center;padding:32px ' + p + 'px;color:var(--muted);font-size:12px;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function html() {
    var opts = Object.keys(PADRAO).map(function (id, i) {
      var t = PADRAO[id];
      return '<button type="button" class="almo-opt' + (i === 0 ? ' ativo' : '') + '" data-valor="' + id + '" onclick="V2_ALMOX.h.escolherOpcao(this,\'almoTipo\')">' + t.emoji + ' ' + t.label + '</button>';
    }).join('');
    return '' +
      '<div class="almo-section"><div class="almo-titulo">📦 Almoxarifado</div>' +
      '<div class="almo-sub">' + (cfg.subTitulo ? esc(cfg.subTitulo) : 'Materiais da Tropa ' + esc(cfg.nomeTropa) + '. Itens compartilhados aparecem também no painel ' + esc(cfg.outraTropa) + '.') + '</div></div>' +
      '<div class="almo-chips-wrap" id="almoModo">' +
        '<button class="almo-chip ativo" onclick="V2_ALMOX.h.trocarModo(\'estoque\',this)">📦 Estoque</button>' +
        '<button class="almo-chip" onclick="V2_ALMOX.h.trocarModo(\'desejos\',this)">🛒 Lista de desejos<span id="almoDesejosCnt"></span></button>' +
        '<button class="almo-chip" id="almoBtnCats" style="margin-left:auto;" onclick="V2_ALMOX.h.abrirCategorias()">⚙ Categorias</button>' +
      '</div>' +
      '<div class="almo-section" id="almoFormWrap"><div class="almo-form-card" id="almoFormCard">' +
        '<div class="almo-form-titulo" id="almoFormHead" onclick="V2_ALMOX.h.toggleForm()" style="cursor:pointer;display:flex;align-items:center;gap:6px;user-select:none;"><span id="almoFormTitulo">➕ Adicionar item</span><span id="almoFormChev" style="margin-left:auto;color:var(--muted);">▾</span></div>' +
        '<div id="almoFormCorpo">' +
          '<label class="almo-campo-label">Nome do item</label>' +
          '<input type="text" id="almoNome" class="almo-input" placeholder="Ex: Barraca Alpine, Jogo da memória…" autocomplete="off" list="v2DistLista">' +
          '<div class="almo-form-grid"><div>' +
            '<label class="almo-campo-label">Tipo</label>' +
            '<select id="almoTipo" class="almo-select" style="display:none;"></select>' +
            '<div class="almo-opt-grupo" id="almoTipoOpts">' + opts + '</div>' +
          '</div><div>' +
            '<label class="almo-campo-label" id="almoQtdLbl">Qtd.</label>' +
            '<input type="number" id="almoQtd" class="almo-input" value="1" min="0" style="text-align:center;">' +
          '</div></div>' +
          '<div id="almoToggleRow" style="margin:10px 0;"><span class="almo-campo-label">Compartilhar com</span>' + chipsCompartilhar(cfg.secao, [], 'almoCompChips') +
          '<div class="almo-toggle-sub" style="margin-top:4px;">Nenhuma marcada = só ' + esc(cfg.nomeTropa) + '. A Diretoria sempre vê tudo.</div></div>' +
          '<button class="almo-btn-add" id="almoBtnAdd" onclick="V2_ALMOX.h.adicionar()">+ Adicionar item</button>' +
        '</div>' +
      '</div></div>' +
      '<div class="almo-busca-wrap-a"><span class="almo-busca-icon-a">🔍</span>' +
        '<input type="search" id="almoBusca" class="almo-busca-input-a" placeholder="Buscar por nome ou tipo…" autocomplete="off" oninput="V2_ALMOX.h.filtrar()" onsearch="V2_ALMOX.h.filtrar()">' +
        '<button class="almo-busca-clear-a" id="almoBuscaClear" onclick="V2_ALMOX.h.limparBusca()">✕</button></div>' +
      '<div class="almo-chips-wrap" id="almoChips"></div>' +
      '<div class="almo-chart-card" id="almoChartCard"><div class="almo-chart-titulo">Quantidade por tipo</div><div id="almoChart"></div></div>' +
      '<div class="almo-lista-wrap"><div class="almo-lista-count" id="almoCount"></div><div id="almoLista"></div></div>';
  }

  function visiveis(desejo) {
    return Object.keys(itens).filter(function (k) {
      var v = itens[k];
      return v && (cfg.verTudo || donoDe(v) === cfg.secao || compartilhadoCom(v).indexOf(cfg.secao) >= 0) && (v.desejo === true) === !!desejo;
    }).sort(function (a, b) { return (itens[a].nome || '').localeCompare(itens[b].nome || '', 'pt'); }).map(function (k) { return [k, itens[k]]; });
  }

  function aplicarCategorias(cats) {
    if (cats && typeof cats === 'object' && !Array.isArray(cats) && Object.keys(cats).length) {
      var lista = Object.keys(cats).filter(function (id) { return cats[id] && cats[id].nome; })
        .sort(function (a, b) { return (cats[a].ordem || 0) - (cats[b].ordem || 0); });
      if (lista.length) {
        TIPOS = {};
        lista.forEach(function (id) { var c = cats[id]; TIPOS[id] = { label: String(c.nome), emoji: String(c.emoji || '📦'), color: /^#[0-9a-fA-F]{6}$/.test(c.cor || '') ? c.cor : '#888888' }; });
      }
    } else {
      TIPOS = JSON.parse(JSON.stringify(PADRAO));
    }
    if (chipAtivo && !TIPOS[chipAtivo]) chipAtivo = '';
    var chips = $('almoChips');
    if (chips) {
      chips.innerHTML = '<button class="almo-chip ' + (chipAtivo ? '' : 'ativo') + '" onclick="V2_ALMOX.h.selecionarChip(this,\'\')">Todos</button>' +
        Object.keys(TIPOS).map(function (id) { var t = TIPOS[id]; return '<button class="almo-chip ' + (chipAtivo === id ? 'ativo' : '') + '" onclick="V2_ALMOX.h.selecionarChip(this,\'' + id + '\')">' + esc(t.emoji) + ' ' + esc(t.label) + '</button>'; }).join('');
    }
    var sel = $('almoTipo'), grupo = $('almoTipoOpts');
    if (sel && grupo) {
      var ids = Object.keys(TIPOS);
      var atual = ids.indexOf(sel.value) >= 0 ? sel.value : ids[0];
      sel.innerHTML = ids.map(function (id) { return '<option value="' + id + '">' + esc(TIPOS[id].emoji) + ' ' + esc(TIPOS[id].label) + '</option>'; }).join('');
      sel.value = atual;
      grupo.innerHTML = ids.map(function (id) { return '<button type="button" class="almo-opt ' + (id === atual ? 'ativo' : '') + '" data-valor="' + id + '" onclick="V2_ALMOX.h.escolherOpcao(this,\'almoTipo\')">' + esc(TIPOS[id].emoji) + ' ' + esc(TIPOS[id].label) + '</button>'; }).join('');
    }
    var g = $('almoBtnCats'); if (g) g.style.display = soLeitura() ? 'none' : '';
  }

  function renderChart() {
    var el = $('almoChart'); if (!el) return;
    var tots = {}; Object.keys(TIPOS).forEach(function (k) { tots[k] = 0; });
    visiveis(false).forEach(function (p) { var v = p[1]; if (tots[v.tipo] !== undefined) tots[v.tipo] += (v.quantidade || 0); });
    var max = Math.max.apply(null, Object.keys(tots).map(function (k) { return tots[k]; }).concat([1]));
    el.innerHTML = Object.keys(TIPOS).map(function (k) {
      var t = TIPOS[k], val = tots[k], pct = Math.round(val / max * 100);
      return '<div class="almo-chart-row"><div class="almo-chart-label">' + esc(t.emoji) + ' ' + esc(t.label) + '</div>' +
        '<div class="almo-chart-track"><div class="almo-chart-bar" style="width:' + pct + '%;background:' + esc(t.color) + '"></div></div>' +
        '<div class="almo-chart-val">' + val + '</div></div>';
    }).join('');
  }

  function renderLista() {
    var el = $('almoLista'), cnt = $('almoCount'); if (!el) return;
    var q = (($('almoBusca') || {}).value || '').trim().toLowerCase();
    var des = modo === 'desejos', ro = soLeitura();
    var lista = visiveis(des);
    if (chipAtivo) lista = lista.filter(function (p) { return p[1].tipo === chipAtivo; });
    if (q) lista = lista.filter(function (p) { var v = p[1], t = TIPOS[v.tipo]; return (v.nome || '').toLowerCase().indexOf(q) >= 0 || (t && t.label.toLowerCase().indexOf(q) >= 0); });
    if (cnt) cnt.textContent = lista.length + ' ' + (lista.length === 1 ? 'item' : 'itens');
    if (!lista.length) { el.innerHTML = '<div class="almo-vazio">' + (des ? 'A lista de desejos está vazia.' : 'Nenhum item encontrado.') + '</div>'; return; }
    el.innerHTML = lista.map(function (p) {
      var id = p[0], v = p[1];
      var t = TIPOS[v.tipo] || { label: 'Sem categoria', emoji: '📦', color: '#888888' };
      var dono = donoDe(v), cm = compartilhadoCom(v), nomeDe = function (s) { return NOMES[s] || s; };
      var todas = cm.length === SEC_ALMOX.length - 1;
      var comp = '';
      if (cfg.verTudo || dono !== cfg.secao) comp += '<span class="almo-badge almo-badge-ind">📍 ' + esc(nomeDe(dono)) + '</span>';
      if (cm.length && (cfg.verTudo || dono === cfg.secao)) comp += '<span class="almo-badge almo-badge-comp">🔗 ' + (todas ? 'Todas as seções' : esc(cm.map(nomeDe).join(', '))) + '</span>';
      else if (!cm.length) comp += '<span class="almo-badge almo-badge-ind">🔒 Só ' + esc(nomeDe(dono)) + '</span>';
      var roi = !podeEditar(v);
      var qtd = roi ? '<div class="almo-qtd-val" style="margin:0 8px">' + (v.quantidade || 0) + '</div>'
        : '<div class="almo-qtd-row"><button class="almo-qtd-btn" onclick="V2_ALMOX.h.atualizarQtd(\'' + esc(id) + '\',-1)">−</button><div class="almo-qtd-val">' + (v.quantidade || 0) + '</div><button class="almo-qtd-btn" onclick="V2_ALMOX.h.atualizarQtd(\'' + esc(id) + '\',1)">+</button></div>';
      var btns = roi ? '' : (des ? '<button class="almo-del-btn" style="opacity:1" onclick="V2_ALMOX.h.marcarComprado(\'' + esc(id) + '\')" title="Marcar como comprado (vai para o estoque)">✅</button>' : '') +
        '<button class="almo-del-btn" style="opacity:1" onclick="V2_ALMOX.h.editar(\'' + esc(id) + '\')" title="Editar">✏️</button>' +
        '<button class="almo-del-btn" onclick="V2_ALMOX.h.deletar(\'' + esc(id) + '\')" title="Remover">🗑</button>';
      return '<div class="almo-item"><div class="almo-item-dot" style="background:' + esc(t.color) + '"></div><div class="almo-item-body">' +
        '<div class="almo-item-nome">' + esc(v.nome || '') + '</div><div class="almo-item-badges">' +
        '<span class="almo-badge" style="background:' + esc(t.color) + '22;color:' + esc(t.color) + ';">' + esc(t.emoji) + ' ' + esc(t.label) + '</span>' + comp + '</div></div>' + qtd + btns + '</div>';
    }).join('');
  }

  function aplicarEstadoForm() {
    var aberto = false; try { aberto = localStorage.getItem(chaveForm()) === '1'; } catch (e) {}
    var corpo = $('almoFormCorpo'), chev = $('almoFormChev'), head = $('almoFormHead');
    if (corpo) corpo.style.display = aberto ? '' : 'none';
    if (chev) chev.textContent = aberto ? '▾' : '▸';
    if (head) head.style.marginBottom = aberto ? '' : '0';
  }

  function render() {
    aplicarEstadoForm();
    if ($('almoNome') && !$('almoNome')._v2esp && window.V2_ESPEC) V2_ESPEC.anexar($('almoNome'), { prefixo: true, listaPadrao: 'v2DistLista', ramo: function () { return cfg.secao; } });
    var des = modo === 'desejos';
    var w = $('almoFormWrap'); if (w) w.style.display = soLeitura() ? 'none' : '';
    if ($('almoChartCard')) $('almoChartCard').style.display = des ? 'none' : '';
    if ($('almoFormTitulo')) $('almoFormTitulo').textContent = des ? '🛒 Adicionar à lista de desejos' : '➕ Adicionar item';
    if ($('almoQtdLbl')) $('almoQtdLbl').textContent = des ? 'Qtd. desejada' : 'Qtd.';
    if ($('almoBtnAdd')) $('almoBtnAdd').textContent = des ? '+ Adicionar à lista' : '+ Adicionar item';
    var n = visiveis(true).length;
    if ($('almoDesejosCnt')) $('almoDesejosCnt').textContent = n ? ' (' + n + ')' : '';
    renderChart(); renderLista();
  }

  async function carregar() {
    try {
      var r = await fetch(url());
      var d = await r.json();
      itens = (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
      var c = itens._config; delete itens._config;
      aplicarCategorias(c && c.categorias);
    } catch (e) { itens = {}; }
  }

  async function abrir() {
    if (!cfg) return;
    if (Object.keys(itens).length === 0) { var el = $('almoLista'); if (el) el.innerHTML = '<div class="almo-vazio">Carregando…</div>'; }
    await carregar();
    render();
  }

  function montar(opts) {
    cfg = opts;
    var c = typeof opts.container === 'string' ? $(opts.container) : opts.container;
    injetarCss();
    c.innerHTML = html();
    aplicarCategorias(null);
    render();
  }

  /* ---------- ações (chamadas pelos botões) ---------- */
  var h = {
    escolherOpcao: function (btn, selId) {
      var sel = $(selId); if (sel) sel.value = btn.dataset.valor;
      btn.parentNode.querySelectorAll('.almo-opt').forEach(function (b) { b.classList.toggle('ativo', b === btn); });
    },
    trocarModo: function (m, btn) {
      modo = m;
      document.querySelectorAll('#almoModo .almo-chip').forEach(function (c) { c.classList.remove('ativo'); });
      if (btn) btn.classList.add('ativo');
      render();
    },
    toggleForm: function () {
      var aberto = false; try { aberto = localStorage.getItem(chaveForm()) === '1'; } catch (e) {}
      try { localStorage.setItem(chaveForm(), aberto ? '0' : '1'); } catch (e) {}
      aplicarEstadoForm();
      if (!aberto) { var i = $('almoNome'); if (i) i.focus(); }
    },
    selecionarChip: function (btn, tipo) {
      chipAtivo = tipo;
      document.querySelectorAll('#almoChips .almo-chip').forEach(function (c) { c.classList.remove('ativo'); });
      btn.classList.add('ativo');
      renderLista();
    },
    filtrar: function () {
      var q = ($('almoBusca').value || '').trim(), clr = $('almoBuscaClear');
      if (clr) clr.style.display = q ? '' : 'none';
      renderLista();
    },
    limparBusca: function () { var i = $('almoBusca'); if (i) { i.value = ''; i.focus(); } h.filtrar(); },

    adicionar: async function () {
      if (soLeitura()) return;
      var nome = ($('almoNome').value || '').trim();
      if ($('almoNome')._v2esp) { var fe = $('almoNome')._v2esp.final(); if (fe.erro) { alert(fe.erro); return; } nome = fe.nome; }
      var tipo = $('almoTipo').value;
      var qtd = Math.max(0, parseInt($('almoQtd').value) || 0);
      var comp = lerChips('almoCompChips');
      if (!nome) { $('almoNome').focus(); return; }
      var item = { nome: nome, quantidade: qtd, tipo: tipo, compartilhado: comp.length > 0, compartilhadoCom: comp, tropa: cfg.secao, criadoEm: new Date().toISOString() };
      if (modo === 'desejos') item.desejo = true;
      try {
        var r = await fetch(url(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) });
        var res = await r.json();
        if (!res || !res.name) { alert('Erro ao salvar no Firebase: ' + (res && res.error ? res.error : 'permissão negada. Verifique as regras do banco de dados.')); return; }
        itens[res.name] = item;
        $('almoNome').value = ''; if ($('almoNome')._v2esp) $('almoNome')._v2esp.atualizar(); $('almoQtd').value = '1'; Array.prototype.forEach.call(document.querySelectorAll('#almoCompChips .almo-opt'), function (b) { b.classList.remove('ativo'); });
        render();
      } catch (e) { alert('Erro ao salvar. Verifique a conexão.'); }
    },
    atualizarQtd: async function (id, delta) {
      if (!itens[id] || !podeEditar(itens[id])) return;
      var nova = Math.max(0, (itens[id].quantidade || 0) + delta);
      itens[id].quantidade = nova; render();
      try { await fetch(url('/' + id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantidade: nova }) }); } catch (e) {}
    },
    deletar: async function (id) {
      if (!itens[id] || !podeEditar(itens[id])) return;
      if (!confirm(itens[id] && itens[id].desejo ? 'Remover este item da lista de desejos?' : 'Remover este item do almoxarifado?')) return;
      delete itens[id]; render();
      try { await fetch(url('/' + id), { method: 'DELETE' }); } catch (e) {}
    },
    marcarComprado: async function (id) {
      if (!itens[id] || !podeEditar(itens[id])) return;
      var quando = new Date().toISOString();
      itens[id].desejo = false; itens[id].compradoEm = quando; render();
      try { await fetch(url('/' + id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ desejo: false, compradoEm: quando }) }); } catch (e) {}
    },

    editar: function (id) {
      var it = itens[id];
      if (!it || !podeEditar(it) || $('almoEditOv')) return;
      var des = it.desejo === true;
      var ov = document.createElement('div');
      ov.className = 'almo-cat-ov'; ov.id = 'almoEditOv';
      var tipoAtual = TIPOS[it.tipo] ? it.tipo : '';
      ov.innerHTML = '<div class="almo-cat-box">' +
        '<div class="almo-form-titulo">✏️ Editar ' + (des ? 'item da lista de desejos' : 'item do almoxarifado') + '</div>' +
        '<label class="almo-campo-label">Nome do item</label>' +
        '<input type="text" class="almo-input" id="almoEditNome" maxlength="80" list="v2DistLista" value="' + esc(it.nome || '') + '">' +
        '<label class="almo-campo-label" style="margin-top:10px;">Tipo</label>' +
        '<div class="almo-opt-grupo" id="almoEditTipo">' + Object.keys(TIPOS).map(function (k) { return '<button type="button" class="almo-opt ' + (k === tipoAtual ? 'ativo' : '') + '" data-valor="' + k + '">' + esc(TIPOS[k].emoji) + ' ' + esc(TIPOS[k].label) + '</button>'; }).join('') + '</div>' +
        '<label class="almo-campo-label" style="margin-top:10px;">' + (des ? 'Qtd. desejada' : 'Qtd.') + '</label>' +
        '<input type="number" class="almo-input" id="almoEditQtd" min="0" value="' + (Number(it.quantidade) || 0) + '" style="max-width:110px;text-align:center;">' +
        '<div style="margin:10px 0;"><span class="almo-campo-label">Compartilhar com</span>' + chipsCompartilhar(donoDe(it), compartilhadoCom(it), 'almoEditChips') + '<div class="almo-toggle-sub" style="margin-top:4px;">Nenhuma marcada = só ' + esc(NOMES[donoDe(it)] || donoDe(it)) + '. A Diretoria sempre vê tudo.</div></div>' +
        '<div class="almo-cat-acoes"><button type="button" id="almoEditCancelar">Cancelar</button><button type="button" class="principal" id="almoEditSalvar">Salvar</button></div></div>';
      document.body.appendChild(ov);
      var grupo = ov.querySelector('#almoEditTipo');
      grupo.querySelectorAll('.almo-opt').forEach(function (b) { b.onclick = function () { grupo.querySelectorAll('.almo-opt').forEach(function (x) { x.classList.toggle('ativo', x === b); }); }; });
      var inEd = ov.querySelector('#almoEditNome'), lido = window.V2_ESPEC ? V2_ESPEC.ler(it.nome) : null;
      if (window.V2_ESPEC && /^especialidade\b/i.test(String(it.nome || ''))) { inEd.value = lido.base; V2_ESPEC.anexar(inEd, { prefixo: true, listaPadrao: 'v2DistLista', vazio: !lido.prog, ramo: function () { return donoDe(it); }, inicial: lido.prog ? { prog: lido.prog, nivel: lido.nivel } : null }); }
      else if (window.V2_ESPEC) V2_ESPEC.anexar(inEd, { prefixo: true, listaPadrao: 'v2DistLista', vazio: true, ramo: function () { return donoDe(it); } });
      var fechar = function () { ov.remove(); };
      ov.querySelector('#almoEditCancelar').onclick = fechar;
      ov.addEventListener('click', function (e) { if (e.target === ov) fechar(); });
      ov.querySelector('#almoEditSalvar').onclick = async function () {
        var nome = ov.querySelector('#almoEditNome').value.trim();
        if (!nome) { ov.querySelector('#almoEditNome').focus(); return; }
        if (inEd._v2esp) { var fe = inEd._v2esp.final(); if (fe.erro) { alert(fe.erro); return; } nome = fe.nome; }
        var ativo = grupo.querySelector('.almo-opt.ativo');
        var tipo = ativo ? ativo.dataset.valor : (it.tipo || Object.keys(TIPOS)[0]);
        var quantidade = Math.max(0, parseInt(ov.querySelector('#almoEditQtd').value) || 0);
        var comp = lerChips('almoEditChips');
        var antes = { nome: it.nome, tipo: it.tipo, quantidade: it.quantidade, compartilhado: it.compartilhado, compartilhadoCom: it.compartilhadoCom };
        Object.assign(it, { nome: nome, tipo: tipo, quantidade: quantidade, compartilhado: comp.length > 0, compartilhadoCom: comp });
        render(); fechar();
        try {
          var r = await fetch(url('/' + id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: nome, tipo: tipo, quantidade: quantidade, compartilhado: comp.length > 0, compartilhadoCom: comp }) });
          var res = await r.json();
          if (!r.ok || (res && res.error)) throw new Error('falhou');
        } catch (e) { Object.assign(it, antes); render(); alert('Não consegui salvar a edição. Verifique a conexão e tente de novo.'); }
      };
    },

    abrirCategorias: function () {
      if (soLeitura() || $('almoCatOv')) return;
      var ov = document.createElement('div');
      ov.className = 'almo-cat-ov'; ov.id = 'almoCatOv';
      ov.innerHTML = '<div class="almo-cat-box"><div class="almo-form-titulo">⚙ Categorias do almoxarifado</div>' +
        '<div class="almo-sub" style="margin-bottom:6px;">Valem para todas as seções. Toque no emoji e escolha abaixo, ou digite o seu.</div>' +
        '<div id="almoCatLinhas"></div><button type="button" class="almo-chip" id="almoCatNova">+ Nova categoria</button>' +
        '<div class="almo-cat-sug" id="almoCatSug"></div>' +
        '<div class="almo-cat-acoes"><button type="button" id="almoCatCancelar">Cancelar</button><button type="button" class="principal" id="almoCatSalvar">Salvar</button></div></div>';
      document.body.appendChild(ov);
      var box = ov.querySelector('#almoCatLinhas');
      var linha = function (id, t) {
        var d = document.createElement('div');
        d.className = 'almo-cat-linha'; d.dataset.id = id || '';
        d.innerHTML = '<input class="almo-input almo-cat-emoji" maxlength="8" value="' + esc(t.emoji) + '" title="Emoji">' +
          '<input class="almo-input almo-cat-nome" maxlength="30" value="' + esc(t.label) + '" placeholder="Nome da categoria">' +
          '<input type="color" class="almo-cat-cor" value="' + esc(t.color) + '" title="Cor">' +
          '<button class="almo-del-btn" type="button" title="Excluir categoria">🗑</button>';
        d.querySelector('.almo-cat-emoji').onfocus = function () { emojiFoco = this; };
        d.querySelector('.almo-del-btn').onclick = function () {
          var usados = id ? Object.keys(itens).filter(function (k) { return itens[k] && itens[k].tipo === id; }).length : 0;
          var msg = usados ? usados + ' item(ns) usam esta categoria e ficarão como "Sem categoria". Excluir mesmo assim?' : 'Excluir esta categoria?';
          if (confirm(msg)) d.remove();
        };
        return d;
      };
      Object.keys(TIPOS).forEach(function (id) { box.appendChild(linha(id, TIPOS[id])); });
      ov.querySelector('#almoCatSug').innerHTML = EMOJIS_SUG.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
      ov.querySelectorAll('#almoCatSug button').forEach(function (b) {
        b.onclick = function () {
          var alvo = emojiFoco && ov.contains(emojiFoco) ? emojiFoco : box.querySelector('.almo-cat-emoji');
          if (alvo) alvo.value = b.textContent;
        };
      });
      ov.querySelector('#almoCatNova').onclick = function () {
        var l = linha('', { emoji: '📦', label: '', color: '#607D8B' });
        box.appendChild(l); l.querySelector('.almo-cat-nome').focus(); emojiFoco = l.querySelector('.almo-cat-emoji');
      };
      var fechar = function () { ov.remove(); emojiFoco = null; };
      ov.querySelector('#almoCatCancelar').onclick = fechar;
      ov.addEventListener('click', function (e) { if (e.target === ov) fechar(); });
      ov.querySelector('#almoCatSalvar').onclick = async function () {
        var linhas = Array.prototype.slice.call(box.querySelectorAll('.almo-cat-linha'));
        if (!linhas.length) { alert('Mantenha pelo menos uma categoria.'); return; }
        var novas = {}, usados = {};
        for (var i = 0; i < linhas.length; i++) {
          var l = linhas[i], nome = l.querySelector('.almo-cat-nome').value.trim();
          if (!nome) { alert('Toda categoria precisa de um nome.'); l.querySelector('.almo-cat-nome').focus(); return; }
          var id = l.dataset.id;
          if (!id) {
            var base = nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'cat';
            id = base; var n = 2;
            while (usados[id] || TIPOS[id] || Object.keys(itens).some(function (k) { return itens[k] && itens[k].tipo === id; })) id = base + '_' + (n++);
          }
          usados[id] = true;
          novas[id] = { nome: nome, emoji: l.querySelector('.almo-cat-emoji').value.trim() || '📦', cor: l.querySelector('.almo-cat-cor').value, ordem: i + 1 };
        }
        try {
          var r = await fetch(url('/_config/categorias'), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(novas) });
          var res = await r.json();
          if (!r.ok || (res && res.error)) { alert('Erro ao salvar as categorias: ' + ((res && res.error) || r.status)); return; }
        } catch (e) { alert('Erro ao salvar. Verifique a conexão.'); return; }
        aplicarCategorias(novas); fechar(); render();
      };
    }
  };

  return { montar: montar, abrir: abrir, h: h };
})();


/* ============================================================
   importar-paxtu.js — importa a Ficha Individual (120) do Paxtu.
   O PDF é lido só no navegador: o arquivo nunca é enviado nem guardado.
   Só estes campos seguem adiante: registro, nome, nascimento, ramo,
   seção, patrulha, conquistas, especialidades e progressão.
   CPF, endereço, telefones, responsáveis e sanções são ignorados.
   ============================================================ */
(function (root) {
  'use strict';

  var RAMOS = [
    { id: 'filhotes', nome: 'Filhotes', icone: '🐣' },
    { id: 'lobinho', nome: 'Lobinho', icone: '🐺', ativo: true, ficha: 'lobinho', frame: 'iframeAlcateia', secao: 'alcateia' },
    { id: 'escoteira', nome: 'Escoteiro', icone: window.icoRamo('escoteira'), ativo: true, ficha: 'escoteiro', frame: 'iframeEscoteira', secao: 'escoteira' },
    { id: 'senior', nome: 'Sênior', icone: window.icoRamo('senior'), ativo: true, ficha: 'senior', frame: 'iframeSenior', secao: 'senior' },
    { id: 'pioneiro', nome: 'Pioneiro', icone: window.icoRamo('cla'), ativo: true, ficha: 'pioneiro', frame: 'iframeCla', secao: 'cla' },
    { id: 'dirigente', nome: 'Dirigente', icone: window.icoRamo('diretoria') }
  ];
  var BLOCOS = ['Conquistas', 'Especialidades', 'Progressão', 'Condecorações', 'Cursos de formação', 'Atividades', 'Sanções'];
  var RX_FICHA = /^Ficha Individual \(\d+ \/ \d+\)$/;

  /* ---------- leitura da ficha (sem tela, para poder testar) ---------- */
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function dataIso(s) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(String(s || '').trim()); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }

  function agruparLinhas(itens) {
    var ord = itens.slice().sort(function (a, b) { return a.pg - b.pg || b.y - a.y || a.x - b.x; }), linhas = [], cur = null;
    ord.forEach(function (i) {
      if (!cur || cur.pg !== i.pg || cur.y - i.y > 2.6) { cur = { pg: i.pg, y: i.y, itens: [] }; linhas.push(cur); }
      cur.itens.push(i);
    });
    linhas.forEach(function (l) {
      l.itens.sort(function (a, b) { return a.x - b.x; });
      l.texto = l.itens.map(function (i) { return i.str; }).join(' ').replace(/\s+/g, ' ').trim();
    });
    return linhas;
  }
  function campo(cab, rotulo) {
    for (var n = 0; n < cab.length; n++) {
      var its = cab[n].itens;
      for (var k = 0; k < its.length; k++) {
        if (its[k].str !== rotulo) continue;
        var v = [];
        for (var j = k + 1; j < its.length && !/:$/.test(its[j].str); j++) v.push(its[j].str);
        return { valor: v.join(' ').trim(), linha: n, item: its[k] };
      }
    }
    return { valor: '', linha: -1 };
  }
  function cartoes(linhas) {
    var res = [], porPg = {};
    linhas.forEach(function (l) { (porPg[l.pg] = porPg[l.pg] || []).push.apply(porPg[l.pg], l.itens); });
    Object.keys(porPg).forEach(function (pg) {
      var its = porPg[pg], xs = [];
      its.forEach(function (i) { if (/^Data:/.test(i.str)) xs.push(i.x); });
      xs.sort(function (a, b) { return a - b; });
      var ini = [];
      xs.forEach(function (x) { if (!ini.length || x - ini[ini.length - 1] > 8) ini.push(x); });
      if (!ini.length) return;
      var cols = ini.map(function () { return []; });
      its.forEach(function (i) {
        var c = 0;
        ini.forEach(function (s, n) { if (s - 4 <= i.x) c = n; });
        cols[c].push(i);
      });
      cols.forEach(function (col) {
        var titulo = [], nivel = null;
        agruparLinhas(col).forEach(function (l) {
          var t = l.texto, m;
          if ((m = /^Nível:\s*(.*)$/.exec(t))) nivel = m[1].trim();
          else if ((m = /^Data:\s*(.*)$/.exec(t))) {
            res.push({ nome: titulo.join(' '), nivel: nivel || null, data: dataIso(m[1]) });
            titulo = []; nivel = null;
          } else titulo.push(t);
        });
      });
    });
    return res;
  }
  // recebe itens { str, x, y, pg } de todas as páginas de um PDF e devolve uma entrada por ficha
  function lerFichas(itens) {
    var fichas = [], cur = null, bloco = null;
    agruparLinhas(itens.filter(function (i) { return String(i.str).trim(); }).map(function (i) {
      return { str: String(i.str).trim(), x: i.x, y: i.y, pg: i.pg };
    })).forEach(function (l) {
      if (RX_FICHA.test(l.texto)) { cur = { cab: [], blocos: {} }; fichas.push(cur); bloco = null; return; }
      if (!cur) return;
      if (BLOCOS.indexOf(l.texto) >= 0) { bloco = l.texto; cur.blocos[bloco] = cur.blocos[bloco] || []; return; }
      if (bloco) cur.blocos[bloco].push(l); else cur.cab.push(l);
    });
    return fichas.map(function (f) {
      var nome = campo(f.cab, 'Nome:'), compl = f.cab[nome.linha + 1];
      var extra = compl && compl.itens.filter(function (i) { return nome.item && i.x < 200 && !/:/.test(i.str); }).map(function (i) { return i.str; }).join(' ');
      var regM = /(\d+)-\d/.exec(campo(f.cab, 'Registro na UEB:').valor), reg = regM ? regM[0] : '';
      return {
        registro: reg, registroBase: regM ? regM[1] : '',
        nome: (nome.valor + (extra && compl.y > nome.item.y - 13 ? ' ' + extra : '')).trim(),
        nasc: dataIso(campo(f.cab, 'Nascido em:').valor), ramo: campo(f.cab, 'Ramo:').valor, funcao: campo(f.cab, 'Função:').valor,
        secao: campo(f.cab, 'Seção:').valor, equipe: campo(f.cab, 'Equipe:').valor,
        conquistas: cartoes(f.blocos['Conquistas'] || []), especialidades: cartoes(f.blocos['Especialidades'] || []), progressao: cartoes(f.blocos['Progressão'] || [])
      };
    }).filter(function (f) { return f.registroBase && f.nome; });
  }
  function idade(nasc) {
    if (!nasc) return null;
    var d = new Date(nasc + 'T00:00:00'), h = new Date(), a = h.getFullYear() - d.getFullYear();
    if (h.getMonth() < d.getMonth() || (h.getMonth() === d.getMonth() && h.getDate() < d.getDate())) a--;
    return a;
  }
  function ehJovem(f) { var a = idade(f.nasc); return norm(f.funcao) === 'nao se aplica' && (a === null || a < 22); }
  function nomeBonito(n) {
    var minus = ['de', 'da', 'do', 'das', 'dos', 'e'];
    return String(n).toLowerCase().split(/\s+/).map(function (p, i) {
      return i && minus.indexOf(p) >= 0 ? p : p.charAt(0).toUpperCase() + p.slice(1);
    }).join(' ');
  }
  function acharJovem(f, est, mapaReg) {
    var porReg = mapaReg[f.registroBase];
    if (porReg && est.jovens.some(function (j) { return j.id === porReg; })) return porReg;
    var alvo = norm(f.nome), toks = alvo.split(' ');
    var exato = est.jovens.filter(function (j) { return norm(j.nome) === alvo; });
    if (exato.length === 1) return exato[0].id;
    var parc = est.jovens.filter(function (j) {
      var t = norm(j.nome).split(' ').filter(Boolean);
      return t.length >= 1 && t.every(function (x) { return toks.indexOf(x) >= 0; }) && (t.length >= 2 || (j.nasc && j.nasc === f.nasc));
    });
    return parc.length === 1 ? parc[0].id : null;
  }
  function alertas(f, ramo) {
    var a = [];
    if (norm(f.ramo) !== norm(ramo.nome)) a.push('A ficha indica ramo ' + (f.ramo || 'não informado') + '.');
    var sec = norm(f.secao);
    if (sec && sec.indexOf(ramo.ficha) < 0) a.push('A ficha indica a seção ' + f.secao + '.');
    return a;
  }

  /* ---------- tela ---------- */
  var E = { ramo: null, arquivos: [], medicas: [], linhas: [], ignorados: 0, erros: [], estado: null, ocupado: false };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function dataBr(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; }

  function abrir() {
    E = { ramo: null, arquivos: [], medicas: [], linhas: [], ignorados: 0, erros: [], estado: null, ocupado: false };
    $('paxtuModalOv').classList.add('open');
    telaInicio();
  }
  function fechar() { if (E.ocupado) return; E.arquivos = []; E.linhas = []; $('paxtuModalOv').classList.remove('open'); }

  function telaInicio() {
    var h = '<p class="paxtu-txt">Envie as Fichas 120 geradas no Paxtu. O arquivo é lido neste navegador e não é guardado. Antes de gravar, você confere tudo.</p>';
    h += '<div class="campo-label">Ramo destas fichas</div><div class="paxtu-ramos" role="radiogroup" aria-label="Ramo">';
    RAMOS.forEach(function (r) {
      h += '<button type="button" role="radio" aria-checked="' + (E.ramo === r.id) + '" class="paxtu-ramo' + (E.ramo === r.id ? ' sel' : '') + '"' + (r.ativo ? ' onclick="ImportarPaxtu.escolher(\'' + r.id + '\')"' : ' disabled') + '><span>' + r.icone + ' ' + r.nome + '</span>' + (r.ativo ? '' : '<small>Em breve</small>') + '</button>';
    });
    h += '</div><div class="campo-label">Fichas em PDF</div>';
    h += '<label class="paxtu-envio"><input type="file" accept="application/pdf,.pdf" multiple onchange="ImportarPaxtu.arquivos(this.files)"><strong>Escolher PDFs</strong><span>Você pode enviar um ou vários arquivos</span></label>';
    if (E.arquivos.length) h += '<ul class="paxtu-arqs">' + E.arquivos.map(function (a) { return '<li>' + esc(a.name) + '</li>'; }).join('') + '</ul>';
    h += '<div class="campo-label" style="margin-top:14px">Fichas médicas (opcional)</div><label class="paxtu-envio"><input type="file" accept="application/pdf,image/*" multiple onchange="ImportarPaxtu.medicas(this.files)"><strong>Anexar fichas médicas</strong><span>PDF ou foto, uma por jovem. O nome do jovem precisa aparecer no arquivo.</span></label>';
    if (E.medicas.length) h += '<ul class="paxtu-arqs">' + E.medicas.map(function (a) { return '<li>🩺 ' + esc(a.name) + '</li>'; }).join('') + '</ul>';
    h += '<div id="paxtuMsg"></div><button type="button" class="btn-primario paxtu-acao" ' + (E.ramo && E.arquivos.length ? '' : 'disabled') + ' onclick="ImportarPaxtu.ler()">Ler fichas</button>';
    $('paxtuModalBody').innerHTML = h;
  }
  function msg(t, erro) { var m = $('paxtuMsg'); if (m) m.innerHTML = t ? '<div class="paxtu-msg' + (erro ? ' erro' : '') + '" role="status">' + esc(t) + '</div>' : ''; }

  var pdfPronto = null;
  function carregarPdf() {
    if (!pdfPronto) pdfPronto = new Promise(function (ok, falha) {
      var s = document.createElement('script');
      s.src = 'Apoio/vendor/pdfjs/pdf.min.js';
      s.onload = function () { root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'Apoio/vendor/pdfjs/pdf.worker.min.js'; ok(root.pdfjsLib); };
      s.onerror = function () { pdfPronto = null; falha(new Error('Não consegui carregar o leitor de PDF.')); };
      document.head.appendChild(s);
    });
    return pdfPronto;
  }
  async function itensDoPdf(lib, arquivo) {
    var doc = await lib.getDocument({ data: await arquivo.arrayBuffer(), disableFontFace: true }).promise, itens = [];
    for (var n = 1; n <= doc.numPages; n++) {
      var pg = await doc.getPage(n), c = await pg.getTextContent();
      c.items.forEach(function (i) { if (i.str) itens.push({ str: i.str, x: i.transform[4], y: i.transform[5], pg: n }); });
    }
    await doc.destroy();
    return itens;
  }
  async function estadoDaSecao(ramo) {
    var f = $(ramo.frame);
    if (!f.getAttribute('src')) f.src = root.V2.pagina({ senior: 'tropa-senior', alcateia: 'alcateia', cla: 'cla-pioneiro' }[ramo.secao] || 'escoteira');
    for (var i = 0; i < 80; i++) {
      var w = f.contentWindow;
      try { if (w && w.paxtuPronto && w.paxtuPronto()) return w; } catch (e) {}
      await root.V2.sleep(250);
    }
    throw new Error('A seção demorou para abrir. Tente de novo.');
  }
  async function ler() {
    if (E.ocupado) return;
    E.ocupado = true; E.erros = []; msg('Lendo as fichas…');
    var ramo = RAMOS.filter(function (r) { return r.id === E.ramo; })[0];
    try {
      var lib = await carregarPdf(), fichas = {};
      for (var i = 0; i < E.arquivos.length; i++) {
        var lidas = [];
        try { lidas = lerFichas(await itensDoPdf(lib, E.arquivos[i])); } catch (e) { console.error(e); }
        if (!lidas.length) E.erros.push(E.arquivos[i].name);
        lidas.forEach(function (f) { fichas[f.registroBase] = f; });
      }
      var todas = Object.keys(fichas).map(function (k) { return fichas[k]; });
      var jovens = todas.filter(ehJovem);
      E.ignorados = todas.length - jovens.length;
      if (!jovens.length) throw new Error(E.erros.length ? 'Não encontrei fichas 120 nesses arquivos.' : 'Não encontrei jovens nessas fichas.');
      var w = await estadoDaSecao(ramo), est = w.paxtuEstado(), reg = await root.V2.paxtuLer(ramo.id, true), mapaReg = {};
      Object.keys(reg).forEach(function (id) { if (reg[id] && reg[id].registro) mapaReg[reg[id].registro] = id; });
      E.estado = est; E.janela = w;
      var usados = {};
      E.linhas = jovens.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }).map(function (f) {
        var id = acharJovem(f, est, mapaReg);
        if (id && usados[id]) id = null;
        if (id) usados[id] = 1;
        var av = alertas(f, ramo), pat = est.patrulhas.filter(function (p) { return norm(p.nome) === norm(f.equipe); })[0];
        return { f: f, id: id, marcado: !(norm(f.ramo) !== norm(ramo.nome) && f.secao && norm(f.secao).indexOf(ramo.ficha) < 0), alertas: av, patrulhaId: pat ? pat.id : null };
      });
      E.ocupado = false;
      telaPrevia();
    } catch (e) { E.ocupado = false; msg(e.message || 'Não foi possível ler os arquivos.', true); }
  }
  function mudancas(l) {
    var novo = !l.id, j = novo ? null : E.estado.jovens.filter(function (x) { return x.id === l.id; })[0], m = [];
    if (novo) m.push('Novo jovem');
    else {
      if (l.f.nasc && j.nasc !== l.f.nasc) m.push('Nascimento: ' + dataBr(j.nasc) + ' → ' + dataBr(l.f.nasc));
      if (l.patrulhaId && j.patrulhaId !== l.patrulhaId) m.push('Patrulha: ' + l.f.equipe);
    }
    if (l.f.equipe && !l.patrulhaId) m.push('Patrulha "' + l.f.equipe + '" não existe no sistema e será ignorada');
    m.push(l.f.especialidades.length + ' especialidades · ' + l.f.conquistas.length + ' conquistas · ' + l.f.progressao.length + ' etapas');
    return m;
  }
  function telaPrevia() {
    var n = E.linhas.filter(function (l) { return l.marcado; }).length, h = '<p class="paxtu-txt"><strong>' + E.linhas.length + ' jovens encontrados.</strong> ' + (E.ignorados ? E.ignorados + ' adultos ignorados. ' : '') + 'Confira antes de gravar.</p>';
    if (E.erros.length) h += '<div class="paxtu-msg erro">Não consegui ler: ' + esc(E.erros.join(', ')) + '</div>';
    h += '<div class="paxtu-lista">';
    E.linhas.forEach(function (l, i) {
      var op = '<option value="">➕ Criar como novo jovem</option>' + E.estado.jovens.map(function (j) {
        var usado = E.linhas.some(function (o, k) { return k !== i && o.id === j.id; });
        return '<option value="' + esc(j.id) + '"' + (l.id === j.id ? ' selected' : '') + (usado ? ' disabled' : '') + '>' + esc(j.nome) + (j.arquivado ? ' (arquivado)' : '') + '</option>';
      }).join('');
      h += '<div class="paxtu-item' + (l.marcado ? '' : ' off') + '"><label class="paxtu-nome"><input type="checkbox" ' + (l.marcado ? 'checked' : '') + ' onchange="ImportarPaxtu.marcar(' + i + ',this.checked)"><span><strong>' + esc(nomeBonito(l.f.nome)) + '</strong><small>Nascimento ' + dataBr(l.f.nasc) + (l.f.equipe ? ' · ' + esc(l.f.equipe) : '') + '</small></span></label>';
      h += '<label class="campo-label" for="paxtuVinc' + i + '">Vincular a</label><select class="campo-input paxtu-sel" id="paxtuVinc' + i + '" onchange="ImportarPaxtu.vincular(' + i + ',this.value)">' + op + '</select>';
      h += '<ul class="paxtu-mud">' + mudancas(l).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      if (l.alertas.length) h += '<div class="paxtu-aviso">⚠️ ' + esc(l.alertas.join(' ')) + '</div>';
      h += '</div>';
    });
    h += '</div><div id="paxtuMsg"></div><div class="paxtu-botoes"><button type="button" class="btn-secundario" onclick="ImportarPaxtu.voltar()">Voltar</button><button type="button" class="btn-primario" id="paxtuGravar" ' + (n ? '' : 'disabled') + ' onclick="ImportarPaxtu.gravar()">Importar ' + n + (n === 1 ? ' jovem' : ' jovens') + '</button></div>';
    $('paxtuModalBody').innerHTML = h;
    var b = $('paxtuModalBody').closest('.lis-modal-box'); if (b) b.scrollTop = 0;
  }
  function registroParaGravar(f) {
    return { registro: f.registroBase, ramo: f.ramo, secao: f.secao, equipe: f.equipe, conquistas: f.conquistas, especialidades: f.especialidades, progressao: f.progressao, importadoEm: new Date().toISOString() };
  }
  async function gravar() {
    if (E.ocupado) return;
    var sel = E.linhas.filter(function (l) { return l.marcado; }), ramo = RAMOS.filter(function (r) { return r.id === E.ramo; })[0];
    if (!sel.length) return;
    E.ocupado = true; var btn = $('paxtuGravar'); if (btn) btn.disabled = true; msg('Gravando…');
    try {
      await root.V2.paxtuTestar(ramo.id); // confere a permissão antes de mexer na seção
      var ids = await E.janela.paxtuAplicar(sel.map(function (l) {
        return { id: l.id, nome: nomeBonito(l.f.nome), nasc: l.f.nasc, patrulhaId: l.patrulhaId };
      }));
      var mapa = {};
      sel.forEach(function (l, i) { if (ids[i]) mapa[ids[i]] = registroParaGravar(l.f); });
      await root.V2.paxtuGravar(ramo.id, mapa);
      if (E.janela.paxtuAtualizar) E.janela.paxtuAtualizar();
      E.ocupado = false; E.arquivos = []; E.linhas = [];
      $('paxtuModalBody').innerHTML = '<div class="paxtu-ok"><div>✓</div><strong>' + sel.length + (sel.length === 1 ? ' jovem importado' : ' jovens importados') + ' em ' + esc(ramo.nome) + '</strong><p>A progressão marcada no sistema não foi alterada.</p><button type="button" class="btn-primario" onclick="ImportarPaxtu.fechar()">Concluir</button></div>';
      if (root.mudarRamo) root.mudarRamo(ramo.secao);
      if (E.medicas.length && root.V2_FICHAMED) { var med = E.medicas; E.medicas = []; var caixa = document.createElement('div'); $('paxtuModalBody').appendChild(caixa); try { root.V2_FICHAMED.lote(med, ramo.secao, (E.janela.paxtuEstado().jovens || []).map(function (j) { return { id: j.id, nome: j.nome }; }), caixa); } catch (e2) { caixa.textContent = 'Não foi possível ler as fichas médicas: ' + e2.message; } }
    } catch (e) {
      console.error(e); E.ocupado = false; if (btn) btn.disabled = false;
      msg(/HTTP (401|403)/.test(String(e.message)) ? 'O banco recusou a gravação. A importação foi cancelada: é preciso liberar a área de dados do Paxtu nas regras do Firebase.' : (e.message || 'Não foi possível gravar.'), true);
    }
  }
  var api = {
    abrir: abrir, fechar: fechar, ler: ler, gravar: gravar, voltar: function () { E.linhas = []; telaInicio(); },
    escolher: function (r) { E.ramo = r; telaInicio(); },
    arquivos: function (l) { E.arquivos = Array.prototype.slice.call(l || []); telaInicio(); },
    medicas: function (l) { E.medicas = Array.prototype.slice.call(l || []); telaInicio(); },
    marcar: function (i, v) { E.linhas[i].marcado = v; telaPrevia(); },
    vincular: function (i, v) { E.linhas[i].id = v || null; telaPrevia(); },
    lerFichas: lerFichas, ehJovem: ehJovem, nomeBonito: nomeBonito, acharJovem: acharJovem, RAMOS: RAMOS
  };
  root.ImportarPaxtu = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Financeiro — fluxo de caixa básico por seção + caixa do grupo (Diretoria).
   Dados em /financeiro/<secao>: config {saldoInicial}, lanc/<id> (entrada|saida; fixa|variavel), fixas/<id> (modelo mensal), prev/<id> (gasto previsto).
   Uso: V2_FIN.montar({ secao:'escoteira', container:'pagina-financeiro' }); V2_FIN.abrir();
        V2_FIN.montarDiretoria({ container:'fin-box' }); V2_FIN.abrirDiretoria();
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return; // no service worker não há tela
  var NOMES = { alcateia: '🐺 Alcateia', escoteira: '⚜️ Escoteira', senior: '🧭 Sênior', cla: '🦉 Clã Pioneiro', grupo: '🏕️ Caixa do grupo' };
  var cfg = null, dir = null, mes = null, dados = {}, formAberto = null;
  var CORES = { ent: '#1b6e3a', sai: '#b3261e', prev: '#a86a00', neutro: '#1B3B6F' };

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function url(sub) { return urlComAuthFirebase(window.V2_CONFIG.DB_URL + '/financeiro' + (sub || '') + '.json'); }
  function brl(v) { return (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function num(t) { t = String(t == null ? '' : t).trim().replace(/[R$\s]/g, ''); if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isFinite(n) ? Math.round(n * 100) / 100 : NaN; }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function mesDe(d) { return String(d || '').slice(0, 7); }
  function nomeMes(m) { var p = m.split('-'), n = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][+p[1] - 1]; return n.charAt(0).toUpperCase() + n.slice(1) + ' de ' + p[0]; }
  function somaMes(m, n) { var p = m.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function dataBR(d) { var p = String(d || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function lista(o) { return Object.keys(o || {}).map(function (k) { var x = o[k]; x.id = k; return x; }); }
  function novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  // ---- cálculo de um caixa ----
  function resumo(c, m) {
    var lanc = lista(c && c.lanc), r = { saldoIni: Number(c && c.config && c.config.saldoInicial) || 0, ent: 0, sai: 0, fixas: 0, vars: 0, saldo: 0, prevPend: 0, mesLanc: [] };
    var tot = r.saldoIni;
    lanc.forEach(function (l) {
      var v = Number(l.valor) || 0; tot += l.tipo === 'entrada' ? v : -v;
      if (mesDe(l.data) === m) {
        r.mesLanc.push(l);
        if (l.tipo === 'entrada') r.ent += v; else { r.sai += v; if (l.natureza === 'fixa') r.fixas += v; else r.vars += v; }
      }
    });
    r.saldo = tot;
    lista(c && c.prev).forEach(function (p) { if (!p.pago) r.prevPend += Number(p.valor) || 0; });
    r.projetado = r.saldo - r.prevPend;
    r.mesLanc.sort(function (a, b) { return String(b.data).localeCompare(String(a.data)); });
    return r;
  }

  function injetarCss() {
    if ($('v2FinCss')) return;
    var st = document.createElement('style'); st.id = 'v2FinCss';
    st.textContent = '.fin{padding:12px 14px 80px}.fin-mes{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px}.fin-mes b{min-width:150px;text-align:center;font-size:15px}'
      + '.fin-btn{border:1px solid var(--border,#ddd);background:var(--card,#fff);color:inherit;border-radius:10px;padding:8px 12px;font-weight:700;font-size:13px;cursor:pointer}.fin-btn.p{background:#1b6e3a;color:#fff;border-color:#1b6e3a}.fin-btn.r{color:#b3261e}.fin-btn.s{padding:4px 8px;font-size:12px}'
      + '.fin-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}.fin-card{background:var(--card,#fff);border:1px solid var(--border,#ddd);border-radius:12px;padding:10px 12px;box-shadow:var(--shadow,none)}.fin-card small{display:block;font-size:11px;color:var(--muted,#666);font-weight:700;text-transform:uppercase;letter-spacing:.3px}.fin-card b{font-size:18px}'
      + '.fin-box{background:var(--card,#fff);border:1px solid var(--border,#ddd);border-radius:12px;padding:12px;margin-bottom:12px}.fin-box h3{margin:0 0 8px;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}'
      + '.fin-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--border,#eee);flex-wrap:wrap}.fin-row:first-of-type{border-top:0}.fin-row .d{flex:1;min-width:140px}.fin-row .d small{display:block;color:var(--muted,#666);font-size:11px}.fin-row .v{font-weight:800;white-space:nowrap}'
      + '.fin-vazio{color:var(--muted,#666);font-size:13px;padding:6px 0}.fin-tag{font-size:10px;font-weight:800;border-radius:8px;padding:1px 6px;background:rgba(27,59,111,.12);margin-left:4px}'
      + '.fin-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px}.fin-md{background:#fff;color:#1a1a1a;border-radius:8px;padding:18px;width:100%;max-width:360px;max-height:90vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.35)}.fin-md>div:last-child:has(button){bottom:-18px!important;margin-bottom:-18px!important;padding-bottom:18px!important}.fin-md h4{margin:0 0 10px;font-size:16px}.fin-md input{width:100%;box-sizing:border-box;padding:10px;border:1px solid #bbb;border-radius:8px;font-size:15px;margin-bottom:8px;background:#fff;color:#1a1a1a}.fin-md .ch{display:flex;gap:6px;margin-bottom:8px}.fin-md .ch button{flex:1;padding:9px;border-radius:8px;border:1px solid #bbb;background:#f3f3f3;color:#1a1a1a;font-weight:700;cursor:pointer}.fin-md .ch button.on{background:#1b6e3a;color:#fff;border-color:#1b6e3a}.fin-md .er{color:#b3261e;font-size:12.5px;margin-bottom:8px;display:none}'
      + '.fin-sec summary{cursor:pointer;font-weight:800;list-style:none}.fin-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-top:8px}';
    document.head.appendChild(st);
  }
  function podeEditar(sec) { return !(cfg && cfg.somenteLeitura && cfg.somenteLeitura()) && !(sec !== (cfg && cfg.secao) && !(dir && sec === 'grupo')); }

  // ---- desenho de um caixa ----
  function cartoes(r) {
    function c(t, v, cor) { return '<div class="fin-card"><small>' + t + '</small><b style="color:' + cor + '">' + brl(v) + '</b></div>'; }
    return '<div class="fin-cards">' + c('Saldo atual', r.saldo, r.saldo < 0 ? CORES.sai : CORES.neutro) + c('Entradas do mês', r.ent, CORES.ent) + c('Saídas do mês', r.sai, CORES.sai)
      + c('Contas fixas (mês)', r.fixas, CORES.sai) + c('Contas variáveis (mês)', r.vars, CORES.sai) + c('Gastos previstos', r.prevPend, CORES.prev) + c('Saldo projetado', r.projetado, r.projetado < 0 ? CORES.sai : CORES.neutro) + '</div>';
  }
  function desenharCaixa(sec, c, edit, ctx) {
    var r = resumo(c, mes), h = cartoes(r), a = "V2_FIN._a('" + sec + "',";
    h += '<div class="fin-box"><h3>Lançamentos de ' + esc(nomeMes(mes)) + (edit ? '<span><button class="fin-btn p s" onclick="' + a + "'entrada')\">➕ Entrada</button> <button class=\"fin-btn s\" onclick=\"" + a + "'saida')\">➖ Saída</button> <button class=\"fin-btn s\" onclick=\"" + a + "'transf')\">🔁 Transferir</button></span>" : '') + '</h3>';
    h += r.mesLanc.length ? r.mesLanc.map(function (l) {
      var ent = l.tipo === 'entrada';
      return '<div class="fin-row"><div class="d">' + esc(l.desc) + (l.transf ? '<span class="fin-tag">transferência</span>' : ent ? '' : '<span class="fin-tag">' + (l.natureza === 'fixa' ? 'fixa' : 'variável') + '</span>') + '<small>' + dataBR(l.data) + '</small></div><span class="v" style="color:' + (ent ? CORES.ent : CORES.sai) + '">' + (ent ? '+' : '−') + ' ' + brl(l.valor) + '</span>'
        + (edit ? (l.transf ? (l.transf.para ? '<button class="fin-btn s r" onclick="' + a + "'del','" + l.id + '\')">🗑</button>' : '') : '<button class="fin-btn s" onclick="' + a + "'" + l.tipo + "','" + l.id + '\')">✏️</button><button class="fin-btn s r" onclick="' + a + "'del','" + l.id + '\')">🗑</button>') : '') + '</div>';
    }).join('') : '<div class="fin-vazio">Nenhum lançamento neste mês.</div>';
    h += '</div>';
    var fx = lista(c && c.fixas);
    h += '<div class="fin-box"><h3>Contas fixas (todo mês)' + (edit ? '<span><button class="fin-btn s" onclick="' + a + "'lancarfixas')\">📥 Lançar no mês</button> <button class=\"fin-btn p s\" onclick=\"" + a + "'fixa')\">➕ Nova</button></span>" : '') + '</h3>';
    h += fx.length ? fx.map(function (f) {
      var lancada = !!(c.lanc && c.lanc['fx_' + f.id + '_' + mes]);
      return '<div class="fin-row"><div class="d">' + esc(f.desc) + '<small>' + (f.dia ? 'vence dia ' + f.dia + ' · ' : '') + (lancada ? '✓ lançada neste mês' : 'ainda não lançada') + '</small></div><span class="v">' + brl(f.valor) + '</span>'
        + (edit ? '<button class="fin-btn s" onclick="' + a + "'fixa','" + f.id + '\')">✏️</button><button class="fin-btn s r" onclick="' + a + "'delfixa','" + f.id + '\')">🗑</button>' : '') + '</div>';
    }).join('') : '<div class="fin-vazio">Nenhuma conta fixa cadastrada (mensalidade, aluguel, taxa…).</div>';
    h += '</div>';
    var pv = lista(c && c.prev).sort(function (x, y) { return String(x.data).localeCompare(String(y.data)); });
    h += '<div class="fin-box"><h3>Gastos previstos' + (edit ? '<button class="fin-btn p s" onclick="' + a + "'prev')\">➕ Novo</button>" : '') + '</h3>';
    h += pv.length ? pv.map(function (p) {
      return '<div class="fin-row" style="' + (p.pago ? 'opacity:.55' : '') + '"><div class="d">' + esc(p.desc) + '<small>' + (p.data ? 'previsto para ' + dataBR(p.data) : 'sem data') + (p.pago ? ' · ✓ pago' : '') + '</small></div><span class="v" style="color:' + CORES.prev + '">' + brl(p.valor) + '</span>'
        + (edit ? (p.pago ? '' : '<button class="fin-btn s" onclick="' + a + "'pagar','" + p.id + '\')">✓ Pago</button>') + '<button class="fin-btn s" onclick="' + a + "'prev','" + p.id + '\')">✏️</button><button class="fin-btn s r" onclick="' + a + "'delprev','" + p.id + '\')">🗑</button>' : '') + '</div>';
    }).join('') : '<div class="fin-vazio">Nenhum gasto previsto.</div>';
    h += '</div>';
    if (edit) h += '<div style="text-align:center"><button class="fin-btn s" onclick="' + a + "'saldo')\">Saldo inicial: " + brl(r.saldoIni) + ' — alterar</button></div>';
    return h;
  }
  function seletorMes() {
    return '<div class="fin-mes"><button class="fin-btn" onclick="V2_FIN._m(-1)">‹</button><b>' + esc(nomeMes(mes)) + '</b><button class="fin-btn" onclick="V2_FIN._m(1)">›</button></div>';
  }

  // ---- seção ----
  function desenhar() {
    var box = $(cfg.container); if (!box) return;
    box.innerHTML = '<div class="fin">' + seletorMes() + desenharCaixa(cfg.secao, dados[cfg.secao] || {}, podeEditar(cfg.secao)) + '</div>';
  }
  async function carregar(secs) {
    try {
      await Promise.all(secs.map(async function (s) {
        var r = await fetch(url('/' + s)); if (!r.ok) throw new Error('HTTP ' + r.status); dados[s] = (await r.json()) || {};
      }));
      return true;
    } catch (e) { return false; }
  }
  function erroBox(id) { var b = $(id); if (b) b.innerHTML = '<div class="fin"><div class="fin-box fin-vazio">Não foi possível carregar o financeiro. Confira a conexão e se as regras do banco já foram atualizadas.</div></div>'; }

  // ---- diretoria ----
  var TODAS = ['alcateia', 'escoteira', 'senior', 'cla'];
  function desenharDir() {
    var box = $(dir.container); if (!box) return;
    var totSaldo = 0, totEnt = 0, totSai = 0, totPrev = 0, totProj = 0;
    var ls = TODAS.concat(['grupo']).map(function (s) {
      var r = resumo(dados[s] || {}, mes); totSaldo += r.saldo; totEnt += r.ent; totSai += r.sai; totPrev += r.prevPend; totProj += r.projetado; return { s: s, r: r };
    });
    var h = '<div class="fin">' + seletorMes() + '<div class="fin-box"><h3>🏕️ Grupo como um todo <small style="font-weight:600;color:var(--muted,#666)">(seções + caixa do grupo)</small></h3>'
      + '<div class="fin-cards" style="margin:0"><div class="fin-card"><small>Saldo total</small><b style="color:' + (totSaldo < 0 ? CORES.sai : CORES.neutro) + '">' + brl(totSaldo) + '</b></div><div class="fin-card"><small>Entradas do mês</small><b style="color:' + CORES.ent + '">' + brl(totEnt) + '</b></div><div class="fin-card"><small>Saídas do mês</small><b style="color:' + CORES.sai + '">' + brl(totSai) + '</b></div><div class="fin-card"><small>Gastos previstos</small><b style="color:' + CORES.prev + '">' + brl(totPrev) + '</b></div><div class="fin-card"><small>Saldo projetado</small><b style="color:' + (totProj < 0 ? CORES.sai : CORES.neutro) + '">' + brl(totProj) + '</b></div></div></div>';
    h += '<div class="fin-box"><h3>Por seção</h3>' + ls.map(function (x) {
      return '<div class="fin-row"><div class="d"><b>' + NOMES[x.s] + '</b><small>entradas ' + brl(x.r.ent) + ' · saídas ' + brl(x.r.sai) + ' · previstos ' + brl(x.r.prevPend) + '</small></div><span class="v" style="color:' + (x.r.saldo < 0 ? CORES.sai : CORES.neutro) + '">' + brl(x.r.saldo) + '</span></div>';
    }).join('') + '</div>';
    h += '<div class="fin-box fin-sec"><details open><summary>' + NOMES.grupo + ' — controle do grupo</summary><div style="margin-top:10px">' + desenharCaixa('grupo', dados.grupo || {}, true) + '</div></details></div>';
    h += TODAS.map(function (s) { return '<div class="fin-box fin-sec"><details data-s="' + s + '"><summary>' + NOMES[s] + ' — detalhes (somente leitura)</summary><div style="margin-top:10px">' + desenharCaixa(s, dados[s] || {}, false) + '</div></details></div>'; }).join('');
    box.innerHTML = h + '</div>';
  }

  // ---- formulário ----
  function abrirForm(tipo, o) {
    var f = $('finOv'); if (f) f.remove();
    var tit = { entrada: 'Entrada', saida: 'Saída', fixa: 'Conta fixa', prev: 'Gasto previsto', saldo: 'Saldo inicial' }[tipo];
    var ov = document.createElement('div'); ov.id = 'finOv'; ov.className = 'fin-ov';
    var h = '<div class="fin-md"><h4>' + (o ? 'Editar ' : 'Nova ') + tit.toLowerCase() + '</h4>';
    if (tipo !== 'saldo') h += '<input id="finDesc" placeholder="Descrição" value="' + esc(o && o.desc) + '">';
    h += '<input id="finVal" inputmode="decimal" placeholder="Valor (R$)" value="' + (o ? String(tipo === 'saldo' ? o.valor : o.valor).replace('.', ',') : '') + '">';
    if (tipo === 'entrada' || tipo === 'saida' || tipo === 'prev') h += '<input id="finData" type="date" value="' + esc((o && o.data) || hoje()) + '">';
    if (tipo === 'fixa') h += '<input id="finDia" inputmode="numeric" placeholder="Dia do vencimento (opcional)" value="' + esc(o && o.dia) + '">';
    if (tipo === 'saida') h += '<div class="ch"><button type="button" data-n="variavel" class="' + (!o || o.natureza !== 'fixa' ? 'on' : '') + '">Conta variável</button><button type="button" data-n="fixa" class="' + (o && o.natureza === 'fixa' ? 'on' : '') + '">Conta fixa</button></div>';
    h += '<div class="er" id="finEr"></div><div style="display:flex;gap:8px"><button class="fin-btn" style="flex:1" id="finNao">Cancelar</button><button class="fin-btn p" style="flex:1" id="finOk">Salvar</button></div></div>';
    ov.innerHTML = h; document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    $('finNao').onclick = function () { ov.remove(); };
    Array.prototype.forEach.call(ov.querySelectorAll('.ch button'), function (b) { b.onclick = function () { Array.prototype.forEach.call(ov.querySelectorAll('.ch button'), function (x) { x.classList.toggle('on', x === b); }); }; });
    setTimeout(function () { var i = $('finDesc') || $('finVal'); if (i) i.focus(); }, 50);
    return ov;
  }
  function erro(t) { var e = $('finEr'); if (e) { e.textContent = t; e.style.display = 'block'; } }
  async function gravar(sec, caminho, valor) {
    var r = await fetch(url('/' + sec + caminho), { method: valor === null ? 'DELETE' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: valor === null ? undefined : JSON.stringify(valor) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var p = caminho.split('/').filter(Boolean), c = (dados[sec] = dados[sec] || {});
    for (var i = 0; i < p.length - 1; i++) c = (c[p[i]] = c[p[i]] || {});
    if (valor === null) delete c[p[p.length - 1]]; else c[p[p.length - 1]] = valor;
  }
  function redesenhar() { if (dir) { var abertos = Array.prototype.map.call(document.querySelectorAll('#' + dir.container + ' details[data-s][open]'), function (d) { return d.dataset.s; }); desenharDir(); abertos.forEach(function (s) { var d = document.querySelector('#' + dir.container + ' details[data-s="' + s + '"]'); if (d) d.open = true; }); } else desenhar(); }

  // ---- transferência de fundos entre caixas: saída aqui, entrada lá ----
  function formTransf(sec) {
    var destinos = TODAS.concat(['grupo']).filter(function (x) { return x !== sec; });
    var f = $('finOv'); if (f) f.remove();
    var ov = document.createElement('div'); ov.id = 'finOv'; ov.className = 'fin-ov';
    ov.innerHTML = '<div class="fin-md"><h4>Transferir fundos de ' + esc(NOMES[sec]) + '</h4><div class="mini" style="margin-bottom:6px">Aparece como <b>saída</b> aqui e como <b>entrada</b> no caixa de destino.</div>'
      + '<select id="finDest" style="width:100%;padding:10px;border-radius:8px;margin-bottom:8px">' + destinos.map(function (x) { return '<option value="' + x + '">' + esc(NOMES[x]) + '</option>'; }).join('') + '</select>'
      + '<input id="finVal" inputmode="decimal" placeholder="Valor (R$)"><input id="finDesc" placeholder="Motivo (opcional)"><input id="finData" type="date" value="' + hoje() + '">'
      + '<div class="er" id="finEr"></div><div style="display:flex;gap:8px"><button class="fin-btn" style="flex:1" id="finNao">Cancelar</button><button class="fin-btn p" style="flex:1" id="finOk">Transferir</button></div></div>';
    document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    $('finNao').onclick = function () { ov.remove(); };
    $('finOk').onclick = async function () {
      var dest = $('finDest').value, val = num($('finVal').value), mot = $('finDesc').value.trim(), dt = $('finData').value || hoje();
      if (isNaN(val) || val <= 0) return erro('Informe um valor válido.');
      var btn = $('finOk'); btn.disabled = true; var id = 'tr_' + novoId(), ok1 = false;
      try {
        await gravar(dest, '/lanc/' + id, { tipo: 'entrada', desc: '🔁 Transferência de ' + NOMES[sec] + (mot ? ': ' + mot : ''), valor: val, data: dt, transf: { de: sec } }); ok1 = true;
        await gravar(sec, '/lanc/' + id, { tipo: 'saida', natureza: 'variavel', desc: '🔁 Transferência para ' + NOMES[dest] + (mot ? ': ' + mot : ''), valor: val, data: dt, transf: { para: dest } });
        ov.remove(); redesenhar();
      } catch (e) {
        if (ok1) { try { await gravar(dest, '/lanc/' + id, null); } catch (x) {} }
        btn.disabled = false; erro('Não foi possível transferir (sem permissão ou sem conexão). Nada foi lançado.');
      }
    };
  }
  async function acao(sec, tipo, id) {
    var c = dados[sec] || {}, sec_ = sec;
    try {
      if (tipo === 'del') {
        var lx = (c.lanc || {})[id];
        if (lx && lx.transf && lx.transf.para) {
          if (!confirm('Excluir esta transferência? A entrada correspondente em ' + (NOMES[lx.transf.para] || lx.transf.para) + ' também será apagada.')) return;
          await gravar(lx.transf.para, '/lanc/' + id, null); await gravar(sec, '/lanc/' + id, null); return redesenhar();
        }
        if (!confirm('Excluir este lançamento?')) return; await gravar(sec, '/lanc/' + id, null); return redesenhar();
      }
      if (tipo === 'transf') return formTransf(sec);
      if (tipo === 'delfixa') { if (!confirm('Excluir esta conta fixa? Os lançamentos já feitos continuam.')) return; await gravar(sec, '/fixas/' + id, null); return redesenhar(); }
      if (tipo === 'delprev') { if (!confirm('Excluir este gasto previsto?')) return; await gravar(sec, '/prev/' + id, null); return redesenhar(); }
      if (tipo === 'pagar') {
        var p = c.prev[id]; if (!confirm('Marcar como pago e lançar ' + brl(p.valor) + ' como saída?')) return;
        var nid = novoId(); await gravar(sec, '/lanc/' + nid, { tipo: 'saida', natureza: 'variavel', desc: p.desc, valor: p.valor, data: hoje(), deprev: id });
        p.pago = true; await gravar(sec, '/prev/' + id, { desc: p.desc, valor: p.valor, data: p.data || '', pago: true }); return redesenhar();
      }
      if (tipo === 'lancarfixas') {
        var fx = lista(c.fixas).filter(function (f) { return !(c.lanc && c.lanc['fx_' + f.id + '_' + mes]); });
        if (!fx.length) return alert('Todas as contas fixas já foram lançadas neste mês (ou não há contas fixas).');
        if (!confirm('Lançar ' + fx.length + ' conta(s) fixa(s) em ' + nomeMes(mes) + '?')) return;
        for (var i = 0; i < fx.length; i++) { var f = fx[i], dia = ('0' + Math.min(28, parseInt(f.dia, 10) || 1)).slice(-2); await gravar(sec, '/lanc/fx_' + f.id + '_' + mes, { tipo: 'saida', natureza: 'fixa', desc: f.desc, valor: f.valor, data: mes + '-' + dia }); }
        return redesenhar();
      }
      var item = id ? (tipo === 'fixa' ? (c.fixas || {})[id] : tipo === 'prev' ? (c.prev || {})[id] : (c.lanc || {})[id]) : null;
      if (tipo === 'saldo') item = { valor: Number(c.config && c.config.saldoInicial) || 0 };
      var ov = abrirForm(tipo, item);
      $('finOk').onclick = async function () {
        var desc = $('finDesc') ? $('finDesc').value.trim() : '', val = num($('finVal').value);
        if (tipo !== 'saldo' && !desc) return erro('Escreva uma descrição.');
        if (isNaN(val) || (tipo !== 'saldo' && val <= 0)) return erro('Informe um valor válido.');
        var btn = $('finOk'); btn.disabled = true;
        try {
          if (tipo === 'saldo') await gravar(sec, '/config/saldoInicial', val);
          else if (tipo === 'fixa') { var dia = parseInt($('finDia').value, 10); await gravar(sec, '/fixas/' + (id || novoId()), { desc: desc, valor: val, dia: dia > 0 && dia <= 31 ? dia : '' }); }
          else if (tipo === 'prev') await gravar(sec, '/prev/' + (id || novoId()), { desc: desc, valor: val, data: $('finData').value || '', pago: !!(item && item.pago) });
          else {
            var nat = tipo === 'saida' ? (ov.querySelector('.ch button.on') || {}).dataset.n || 'variavel' : null, o = { tipo: tipo, desc: desc, valor: val, data: $('finData').value || hoje() };
            if (nat) o.natureza = nat; await gravar(sec, '/lanc/' + (id || novoId()), o);
          }
          ov.remove(); redesenhar();
        } catch (e) { btn.disabled = false; erro('Não foi possível salvar (sem permissão ou sem conexão).'); }
      };
    } catch (e) { alert('Não foi possível concluir. Verifique a conexão e as permissões.'); }
  }

  root.V2_FIN = {
    montar: function (o) { cfg = o; dir = null; injetarCss(); mes = mes || mesDe(hoje()); },
    abrir: async function () { if (!cfg) return; var b = $(cfg.container); if (b && !b.innerHTML) b.innerHTML = '<div class="fin"><div class="fin-vazio">Carregando…</div></div>'; if (await carregar([cfg.secao])) desenhar(); else erroBox(cfg.container); },
    montarDiretoria: function (o) { dir = o; cfg = null; injetarCss(); mes = mes || mesDe(hoje()); },
    abrirDiretoria: async function () { if (!dir) return; var b = $(dir.container); if (b && !b.innerHTML) b.innerHTML = '<div class="fin"><div class="fin-vazio">Carregando…</div></div>'; if (await carregar(TODAS.concat(['grupo']))) desenharDir(); else erroBox(dir.container); },
    _m: function (n) { mes = somaMes(mes, n); redesenhar(); },
    _a: function (sec, tipo, id) { acao(sec, tipo, id); }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Funções comuns às seções (Alcateia, Escoteira, Sênior, Clã) — antes repetidas em cada página.
   ============================================================ */
function nomeCurto(n){ const p = String(n || '').trim().split(/\s+/); return p.slice(0,2).join(' '); }
function syncJovens(){
  const ativos = YOUTH_DATA.filter(y => y && !y.archived);
  ativos.forEach((y,i) => { if (!y.color) y.color = COLOR_PALETTE[i % COLOR_PALETTE.length]; });
  JOVENS = ativos.map(y => y.id);
  JNOMES = ativos.map(y => nomeCurto(y.name));
  JCORES = ativos.map(y => y.color);
}
function actJ(){ return JOVENS.map((yid,i) => ({yid:yid,i:i})); }
function renderAllTabs(){ renderAll(); renderCal(); renderCiclo(); renderJovens(); renderBP(); }
async function renovarSessaoV2() {
  if (!firebaseRefreshToken) return;
  const r = await renovarTokenSessao(firebaseRefreshToken);
  if (r) { firebaseAuthToken = r.idToken; firebaseRefreshToken = r.refreshToken; salvarSessao(); }
}
function mostrarModoLeitura(motivo) {
  if ($('bannerLeitura')) return;
  const d = document.createElement('div');
  d.id = 'bannerLeitura';
  d.style.cssText = 'position:sticky;top:0;z-index:9999;background:#E8EEF7;border-bottom:2px solid #1B3B6F;color:#1B3B6F;padding:8px 12px;font-size:12px;text-align:center;';
  d.textContent = '📴 Sem conexão — você pode continuar usando e marcando. As alterações ficam guardadas neste aparelho e são enviadas sozinhas quando o sinal voltar (não feche o app antes disso, nem saia da conta).';
  document.body.insertBefore(d, document.body.firstChild);
}
function sincronizadoOffline(res, recarregar) {
  if (res && res.n) {
    V2.registrarHistorico(V2_NODE, registroLogado, '', 'Enviou ' + res.n + ' alteração(ões) feitas sem internet', res.n);
    alert('✓ ' + res.n + ' alteração(ões) feitas sem internet foram enviadas.');
  }
  if (recarregar) location.reload();
}
function preservarScroll(fn){ const y = window.scrollY; fn(); window.scrollTo(0, y); }
function toggleEixo(id){ eixosAbertos[id] = !(eixosAbertos[id] ?? true); persistir('eixosAbertos', eixosAbertos); aplicarEstadoEixo(id); }
function aplicarEstadoEixo(id){
  const aberto = eixosAbertos[id] ?? true;
  $('bl-' + id).style.display = aberto ? '' : 'none';
  $('chev-' + id).style.transform = aberto ? '' : 'rotate(-90deg)';
}
function getBlock(id){ return BLOCKS.find(b => b.id === id); }
function garantirBloco(id, ...chaves){
  if (!S[id] || typeof S[id] !== 'object') S[id] = {};
  chaves.forEach(k => { if (!S[id][k] || Array.isArray(S[id][k])) S[id][k] = {}; });
  return S[id];
}
function marcarConcluido(bid, yid){
  const novo = concluidoCalc(bid, yid), atual = isConcluido(bid, yid);
  if (novo === atual) return;
  garantirBloco(bid, 'concluded').concluded[yid] = novo ? 1 : 0;
}
function variaveisDe(bl){
  const cust = S[bl.id]?.custom || {};
  return bl.variable.concat(Object.keys(cust).map(cid => ({id:cid, name:cust[cid].name, custom:true})));
}
function isConcluido(bid, yid){ return S[bid]?.concluded?.[yid] === 1; }
function addCustom(bid){
  const inp = $('cust-' + bid); const nome = (inp.value || '').trim();
  if (!nome) return;
  const bl = garantirBloco(bid, 'custom');
  bl.custom['c' + Date.now().toString(36)] = { name: nome };
  inp.value = '';
  saveState(); preservarScroll(renderAll);
}
function removerCustom(bid, cid){
  if (!confirm('Remover esta ação personalizada? As marcações feitas nela também deixam de contar.')) return;
  const bl = garantirBloco(bid, 'custom', 'v');
  delete bl.custom[cid]; delete bl.v[cid];
  YOUTH_DATA.forEach(y => marcarConcluido(bid, y.id));
  saveState(); preservarScroll(renderAll);
}
function tabelaCabecalho(rotulo){
  return `<thead><tr><th class="act-col">${rotulo}</th>${actJ().map(({i}) => `<th>${esc(JNOMES[i].split(' ')[0])}</th>`).join('')}</tr></thead>`;
}
function secaoAcoes(bid, tipo, lista, rotulo, rotuloClasse, estilo){
  if (!lista.length) return '';
  const rows = lista.map(a => {
    const cells = actJ().map(({yid}) => {
      const ok = feito(bid, tipo, a.id, yid);
      const st = estilo ? (ok ? estilo.on : estilo.off) : '';
      return `<td><div class="cb ${ok?'done':'pending'}" ${st?`style="${st}"`:''} onclick="toggle('${bid}','${tipo}','${a.id}','${yid}')">${ok ? (estilo ? '★' : '✓') : '·'}</div><div style="text-align:center;margin-top:2px">${window.V2_CONV ? window.V2_CONV.btn(yid, 't|' + bid + '|' + tipo + '|' + a.id, ((getBlock(bid) || {}).name || '') + ': ' + a.name) : ''}</div></td>`;
    }).join('');
    const icone = tipo === 'f' ? '📌 ' : tipo === 's' ? '🎖 ' : tipo === 'g' ? '🏅 ' : '';
    const x = a.custom ? `<button class="custom-x" title="Remover ação personalizada" onclick="removerCustom('${bid}','${a.id}')">✕</button>` : '';
    return `<tr class="${tipo==='f'?'fixed-row':''}"><td class="act-col">${icone}${esc(a.name)}${a.custom?' <em style="color:#999;font-size:9px;">(personalizada)</em>':''}${x}</td>${cells}</tr>`;
  }).join('');
  return `<div class="actions-section">${rotuloClasse}<div class="actions-table-wrap"><table class="actions-table">${tabelaCabecalho(rotulo)}<tbody>${rows}</tbody></table></div></div>`;
}
function irParaBloco(bid){
  mudarVista('eixo');
  const b = getBlock(bid); eixosAbertos[b.eixo] = true; aplicarEstadoEixo(b.eixo);
  const el = document.querySelector(`details[data-block-id="${bid}"]`);
  if (el) { el.open = true; blocosAbertos[bid] = true; persistir('blocosAbertos', blocosAbertos); el.scrollIntoView({behavior:'smooth', block:'start'}); }
}
function eventosOrdenados(){ return Object.values(eventos).filter(Boolean).sort((a,b) => String(a.dataISO).localeCompare(String(b.dataISO)) || String(a.nome).localeCompare(String(b.nome))); }
function cicloPadrao() {
  return [
    { key: '2s26', titulo: '2º Semestre 2026', ini: '2026-08-01', fim: '2026-11-28', cor1: '#6D1026', cor2: '#9C1B3A', origem: true, semeado: true, blocos: cicloSementes(0), metas: [] },
    { key: '1s27', titulo: '1º Semestre 2027', ini: '2027-02-01', fim: '2027-06-30', cor1: '#1B3B6F', cor2: '#2A5298', origem: true, semeado: true, blocos: cicloSementes(1), metas: [] }
  ];
}
function normalizarCiclo(v) {
  const lista = Array.isArray(v) ? v : Object.values(v || {});
  if (!lista.length) return cicloPadrao();
  return lista.filter(Boolean).map(s => {
    const o = Object.assign({}, s, { blocos: Object.values(s.blocos || {}), metas: Object.values(s.metas || {}).filter(Boolean) });
    if (!o.semeado) { o.semeado = true; const k = ['2s26', '1s27'].indexOf(o.key); if (k >= 0 && !o.blocos.filter(Boolean).length) o.blocos = cicloSementes(k); }
    return o;
  });
}
function cicloSem(key) { return CICLO_SEM.find(s => s.key === key); }
function cicloTogglePicker(k, j) { const key = k + '_' + j; cicloPickerAberto = cicloPickerAberto === key ? null : key; renderCiclo(); }
function cicloSelectBloco(sem, j) {
  const sel = sem.blocos[j] || '', def = sel ? BLOCKS.find(b => b.id === sel) : null, key = sem.key + '_' + j, aberto = cicloPickerAberto === key;
  const cor = def ? (EIXOS[def.eixo] || {}).cor : '';
  const estiloBtn = def ? 'background:' + cor + ';color:#fff;border-color:' + cor + ';' : '';
  let painel = '';
  if (aberto) {
    painel = '<div class="itens-picker-scroll-sr" style="display:block;">' + Object.keys(EIXOS).map(k => {
      const blocos = BLOCKS.filter(b => b.eixo === k).map(b => '<div class="picker-bloco-sr" style="' + (b.id === sel ? 'border-color:' + EIXOS[k].cor + ';' : '') + '"><div class="picker-bloco-head-sr" onclick="cicloTrocarBloco(\'' + sem.key + '\',' + j + ',\'' + b.id + '\')"><span>' + esc(b.name) + '</span>' + (b.id === sel ? '<span class="picker-bloco-count-sr">✓ selecionado</span>' : '') + '</div></div>').join('');
      return '<div class="eixo-picker-header-sr" style="background:' + EIXOS[k].cor + '">' + esc(EIXOS[k].label) + '</div>' + blocos;
    }).join('') + '<div class="picker-bloco-sr" style="cursor:pointer;"><div class="picker-bloco-head-sr" onclick="cicloTrocarBloco(\'' + sem.key + '\',' + j + ',\'\')"><span>— Limpar seleção</span></div></div></div>';
  }
  return '<div style="display:flex;align-items:flex-start;gap:6px;margin-bottom:6px;"><div style="flex:1;min-width:0;"><button type="button" class="btn-picker-toggle-sr" style="' + estiloBtn + '" onclick="cicloTogglePicker(\'' + sem.key + '\',' + j + ')"><span>' + (def ? esc(def.name) : 'Selecionar bloco') + '</span><span class="chev" style="transform:rotate(' + (aberto ? 180 : 0) + 'deg);' + (def ? 'color:#fff;' : '') + '">▾</span></button>' + painel +
    '</div>' +
    '<button class="btn-ic" style="color:#E74C3C;flex-shrink:0;" onclick="cicloRemoverBloco(\'' + sem.key + '\',' + j + ')" title="Remover este bloco">✕</button></div>';
}
function cicloTrocarBloco(k, j, v) { cicloSem(k).blocos[j] = v; cicloPickerAberto = null; saveState(); renderCiclo(); }
function cicloAddBloco(k) { cicloSem(k).blocos.push(''); saveState(); renderCiclo(); }
function cicloRemoverBloco(k, j) { cicloPickerAberto = null; cicloSem(k).blocos.splice(j, 1); saveState(); renderCiclo(); }
var cicloMetaForm = null, cicloMetaEd = null;
function cicloMetaAbrir(k) { cicloMetaForm = k; cicloMetaEd = null; renderCiclo(); }
function cicloMetaEditar(k, i) { cicloMetaForm = k; cicloMetaEd = { k: k, i: i }; renderCiclo(); }
function cicloMetaCancelar() { cicloMetaForm = null; cicloMetaEd = null; renderCiclo(); }
function cicloAddMeta(k) {
  const t = document.getElementById('cicloMetaTxt_' + k), ic = document.getElementById('cicloMetaIc_' + k);
  if (!t || !t.value.trim()) { alert('Escreva o texto da meta.'); return; }
  const m = { icone: ic.value, texto: t.value.trim() };
  if (cicloMetaEd && cicloMetaEd.k === k) cicloSem(k).metas[cicloMetaEd.i] = m; else cicloSem(k).metas.push(m);
  cicloMetaForm = null; cicloMetaEd = null; saveState(); renderCiclo();
}
function cicloRemoverMeta(k, i) { if (!confirm('Remover esta meta?')) return; cicloSem(k).metas.splice(i, 1); saveState(); renderCiclo(); }
function cicloToggle(k) { cicloAbertos[k] = !cicloAbertos[k]; renderCiclo(); }
function cicloEditar(k) { cicloEditando = k; cicloAbertos[k] = true; renderCiclo(); }
function cicloCancelar() { cicloEditando = null; renderCiclo(); }
function cicloSalvar(k) {
  const s = cicloSem(k), t = document.getElementById('cicloTit_' + k).value.trim();
  if (!t) { alert('Dê um título ao semestre.'); return; }
  s.titulo = t; s.ini = document.getElementById('cicloIni_' + k).value; s.fim = document.getElementById('cicloFim_' + k).value;
  s.cor1 = document.getElementById('cicloC1_' + k).value; s.cor2 = document.getElementById('cicloC2_' + k).value;
  cicloEditando = null; saveState(); renderCiclo();
}
function cicloNovo() {
  const key = 'sem' + Date.now();
  CICLO_SEM.push({ key, titulo: 'Novo semestre', ini: '', fim: '', cor1: '#1B3B6F', cor2: '#2A5298', origem: false, blocos: [], metas: [] });
  cicloAbertos[key] = true; cicloEditando = key; saveState(); renderCiclo();
}
function cicloRemover(k) {
  if (!confirm('Remover este semestre? Os blocos-foco e metas dele também serão apagados.')) return;
  CICLO_SEM = CICLO_SEM.filter(s => s.key !== k); delete cicloAbertos[k]; saveState(); renderCiclo();
}
function cicloAtualResumo() {
  const hoje = new Date().toISOString().slice(0, 10);
  const s = CICLO_SEM.find(x => x.ini && x.fim && hoje >= x.ini && hoje <= x.fim) || CICLO_SEM.find(x => x.blocos.filter(Boolean).length) || CICLO_SEM[0];
  if (!s) return null;
  return { titulo: s.titulo, periodo: fmtPeriodoCiclo(s), blocos: s.blocos.filter(Boolean).map(id => { const b = BLOCKS.find(x => x.id === id); return b ? { nome: b.name, cor: (EIXOS[b.eixo] || {}).cor || '#666', feitos: JOVENS.filter(y => isConcluido(id, y)).length, total: JOVENS.length } : null; }).filter(Boolean) };
}
function cicloCard(s) {
  if (MODO_VIEW) return cicloCardView(s);
  const aberto = !!cicloAbertos[s.key], ed = cicloEditando === s.key;
  const grad = 'background:linear-gradient(135deg,' + s.cor1 + ',' + s.cor2 + ');';
  let h = '<div class="sem-section" style="margin-top:14px;">';
  if (ed) {
    h += '<div class="sem-header" style="' + grad + 'border-radius:var(--r);"><div style="display:flex;flex-direction:column;gap:8px;">' +
      '<input type="text" class="f-input" id="cicloTit_' + s.key + '" value="' + esc(s.titulo) + '" placeholder="Título do semestre">' +
      '<div style="display:flex;gap:8px;"><input type="date" class="f-input" id="cicloIni_' + s.key + '" value="' + esc(s.ini || '') + '"><input type="date" class="f-input" id="cicloFim_' + s.key + '" value="' + esc(s.fim || '') + '"></div>' +
      '<div style="display:flex;gap:10px;align-items:center;"><label style="font-size:11px;color:#fff;font-weight:700;">Cores do cabeçalho</label><input type="color" id="cicloC1_' + s.key + '" value="' + s.cor1 + '"><input type="color" id="cicloC2_' + s.key + '" value="' + s.cor2 + '"></div>' +
      '<div style="display:flex;gap:8px;"><button class="btn-prim" style="flex:1;padding:8px;font-size:12px;" onclick="cicloSalvar(\'' + s.key + '\')">💾 Salvar</button><button class="btn-sec" style="flex:1;padding:8px;font-size:12px;" onclick="cicloCancelar()">Cancelar</button></div></div></div>';
  } else {
    h += '<div class="sem-header" style="' + grad + 'border-radius:' + (aberto ? 'var(--r) var(--r) 0 0' : 'var(--r)') + ';cursor:pointer;position:relative;" onclick="cicloToggle(\'' + s.key + '\')"><h3 style="padding-right:90px;">📅 ' + esc(s.titulo) + '</h3><div class="period">' + fmtPeriodoCiclo(s) + '</div>' +
      '<button class="btn-ic" style="position:absolute;top:10px;right:' + (s.origem ? '38px' : '66px') + ';background:rgba(255,255,255,.2);border-color:rgba(255,255,255,.35);color:#fff;padding:3px 7px;" onclick="event.stopPropagation();cicloEditar(\'' + s.key + '\')">✏️</button>' +
      (s.origem ? '' : '<button class="btn-ic" style="position:absolute;top:10px;right:38px;background:rgba(255,255,255,.2);border-color:rgba(255,255,255,.35);color:#fff;padding:3px 7px;" onclick="event.stopPropagation();cicloRemover(\'' + s.key + '\')">🗑️</button>') +
      '<span style="position:absolute;top:11px;right:12px;color:#fff;font-size:13px;transform:rotate(' + (aberto ? 180 : 0) + 'deg);">▾</span></div>';
  }
  if (aberto && !ed) {
    const ext = eventosOrdenados().filter(e => e.externa && (!s.ini || e.dataISO >= s.ini) && (!s.fim || e.dataISO <= s.fim));
    const ids = s.blocos.filter(Boolean);
    h += '<div class="sem-body"><div class="section-label" style="margin-bottom:7px;">Blocos-foco do semestre</div><div class="sem-blocks">' +
      s.blocos.map((b, j) => cicloSelectBloco(s, j)).join('') + (s.blocos.length ? '' : '<div style="font-size:11px;color:var(--muted);">Nenhum bloco selecionado ainda.</div>') +
      '<button class="btn-ic" style="width:100%;margin-top:4px;text-align:center;" onclick="cicloAddBloco(\'' + s.key + '\')">+ Adicionar bloco</button></div>' +
      '<div class="sem-special"><div class="section-label" style="margin-bottom:7px;">📍 Atividades externas marcadas no calendário</div>' +
      (ext.length ? ext.map(e => '<div class="sem-special-item"><span class="sem-special-icon">📍</span><div><strong>' + new Date(e.dataISO + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ':</strong> ' + esc(e.nome) + '</div></div>').join('') : '<div style="font-size:11px;color:var(--muted);">Nenhuma atividade externa marcada ainda. Marque o toggle "🌍 Atividade externa" ao criar uma atividade no Calendário.</div>') + '</div>' +
      '<div class="milestone-box"><div class="section-label" style="margin-bottom:7px;">Metas — ' + esc(s.titulo) + '</div>' +
      s.metas.map((m, i) => '<div class="milestone-item" style="align-items:center;"><span class="milestone-star">' + esc(m.icone) + '</span><div style="flex:1;">' + esc(m.texto) + '</div><div style="display:flex;gap:4px;flex-shrink:0;"><button class="btn-ic" onclick="cicloMetaEditar(\'' + s.key + '\',' + i + ')">✏️</button><button class="btn-ic" style="color:#E74C3C;" onclick="cicloRemoverMeta(\'' + s.key + '\',' + i + ')">🗑️</button></div></div>').join('') +
      (!s.metas.length && cicloMetaForm !== s.key ? '<div style="font-size:11px;color:var(--muted);padding:4px 0;">Nenhuma meta cadastrada ainda.</div>' : '') +
      (cicloMetaForm === s.key ? (function () {
        const ed = cicloMetaEd && cicloMetaEd.k === s.key ? s.metas[cicloMetaEd.i] : null, vi = ed ? ed.icone : '⭐', vt = ed ? ed.texto : '';
        return '<div style="margin-top:8px;padding:10px;background:#FAFAF8;border-radius:8px;display:flex;flex-direction:column;gap:8px;"><select class="f-input" id="cicloMetaIc_' + s.key + '">' +
          [['⭐', 'Marco'], ['🏆', 'Conquista'], ['🎯', 'Meta'], ['📌', 'Observação']].map(o => '<option value="' + o[0] + '"' + (vi === o[0] ? ' selected' : '') + '>' + o[0] + ' ' + o[1] + '</option>').join('') +
          '</select><textarea class="f-input" id="cicloMetaTxt_' + s.key + '" rows="2" placeholder="Ex: Fulano conclui o bloco 5">' + esc(vt) + '</textarea>' +
          '<div style="display:flex;gap:8px;"><button class="btn-prim" style="flex:1;padding:8px;font-size:12px;" onclick="cicloAddMeta(\'' + s.key + '\')">💾 Salvar</button><button class="btn-sec" style="flex:1;padding:8px;font-size:12px;" onclick="cicloMetaCancelar()">Cancelar</button></div></div>';
      })() : '<button class="btn-ic" style="margin-top:8px;width:100%;text-align:center;" onclick="cicloMetaAbrir(\'' + s.key + '\')">+ Adicionar meta</button>') + '</div>' +
      '<div class="prog-overview"><div class="prog-overview-title">Previsão de blocos ao final de ' + esc(s.titulo) + '</div>' +
      actJ().map(({ yid, i }) => {
        const n = statsJovem(yid).n, ganho = ids.filter(b => !isConcluido(b, yid)).length, exp = Math.min(TOTAL_BLOCOS, n + ganho), et = etapaAtual(exp);
        return '<div class="prog-mini-row"><span class="prog-mini-name">' + esc(JNOMES[i]) + '</span><div class="prog-mini-track"><div class="prog-mini-bar" style="width:' + Math.round(exp / TOTAL_BLOCOS * 100) + '%;background:' + JCORES[i] + ';"></div></div><span class="prog-mini-label" style="color:' + et.c + '">' + exp + '/' + TOTAL_BLOCOS + '</span></div>';
      }).join('') + '</div></div>';
  }
  return h + '</div>';
}
function renderCiclo() {
  const c = document.getElementById('ciclo-content'); if (!c) return;
  c.innerHTML = CICLO_SEM.map(cicloCard).join('') + (MODO_VIEW ? '' : '<button class="btn-sec" style="display:block;width:calc(100% - 24px);margin:16px 12px 24px;padding:12px;font-size:13px;font-weight:700;text-align:center;" onclick="cicloNovo()">+ Adicionar novo semestre</button>');
}
async function iniciarVisualizacao() {
  document.body.classList.add('modo-view');
  let dados = null, falhou = false;
  try { dados = await V2.lerCamposPublicos(V2_NODE, CAMPOS_PUBLICOS_VIEW); } catch (e) { console.error('Visualização: falha ao carregar:', e); falhou = true; }
  YOUTH_DATA = []; syncJovens();
  aplicarDados(dados || {});
  __store = { salvar: () => Promise.reject(new Error('Visualização somente leitura.')), offline: false };
  window.calSecaoEventos = () => Object.values(eventos).filter(Boolean).map(e => ({ id: e.id, nome: e.nome, ini: e.dataISO, local: e.local, pres: 0 }));
  try { V2_CAL.montarPublico({ container: 'calGrupoBox', secao: V2_NODE }); } catch (e) { console.error(e); }
  renderCalView(); renderCiclo();
  if (falhou) { const l = $('cal-lista'); if (l) l.innerHTML = '<div class="cla-vazio">Não foi possível carregar os dados agora. Tente atualizar a página em instantes.</div>'; }
  const btn = document.querySelector('.tab-btn[data-tab="cal"]'); showTab('cal', btn);
}
function renderCalView() {
  const list = $('cal-lista'); if (!list) return; list.innerHTML = '';
  const evs = eventosOrdenados();
  if (!evs.length) { list.innerHTML = '<div class="cla-vazio"><span class="ico">📅</span>Nenhuma atividade cadastrada ainda.</div>'; return; }
  let mesAtual = '';
  evs.forEach(ev => {
    const d = new Date((ev.dataISO || '') + 'T12:00:00'), valida = !isNaN(d), mes = valida ? ev.dataISO.slice(0, 7) : 'sem-data';
    if (mes !== mesAtual) { mesAtual = mes; const h = document.createElement('div'); h.className = 'cal-section-hdr'; h.style.marginTop = list.children.length ? '20px' : ''; h.textContent = '📅 ' + (valida ? d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : 'Sem data'); list.appendChild(h); }
    const fmt = ev.fmt || 'C', itens = Array.isArray(ev.itens) ? ev.itens : Object.values(ev.itens || {});
    const tags = itens.map(b => getBlock(b)).filter(Boolean).map(b => '<span class="bloco-tag">📌 ' + esc(b.name) + '</span>').join('');
    const ex = (CAL_EXTRAS && CAL_EXTRAS[ev.id]) || {}, lk = linkSeguro(ex.link);
    const card = document.createElement('div'); card.className = 'cal-card'; card.style.cssText = 'flex-direction:column;margin:0 12px 8px';
    card.innerHTML = '<div style="display:flex;"><div class="cal-strip strip-normal"><div class="strip-day" style="font-size:18px">' + (valida ? String(d.getDate()).padStart(2, '0') : '--') + '</div><div class="strip-mon">' + (valida ? d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase() : '') + '</div></div>' +
      '<div class="cal-body" style="flex:1;"><div style="font-size:12px;font-weight:800;color:var(--vinho);margin-bottom:3px;">' + (ev.externa ? '<span class="externa-badge-sr">🌍 Externa</span>' : '') + esc(ev.nome) + '</div>' +
      (ev.local ? '<div style="font-size:10px;color:var(--muted);margin-bottom:2px;">📍 ' + esc(ev.local) + '</div>' : '') +
      (ev.responsavel ? '<div style="font-size:10px;color:var(--muted);margin-bottom:4px;">👤 ' + esc(ev.responsavel) + '</div>' : '') +
      '<div class="cal-meta"><span class="fmt-badge fmt-' + (FMT_CLASSE[fmt] || 'T') + '" title="' + esc(FMT_NOME[fmt] || '') + '">' + esc(fmt) + '</span>' + tags + '</div>' +
      (ev.txt ? '<div class="cal-text">' + esc(ev.txt) + '</div>' : '') +
      (lk ? '<a class="evento-link-sr" href="' + esc(lk) + '" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;">🔗 Abrir link</a>' : '') +
      (ex.resposta ? '<div class="cal-text" style="margin-top:6px;border-left:3px solid var(--vinho);padding-left:8px;">💬 ' + esc(ex.resposta) + '</div>' : '') + '</div></div>';
    list.appendChild(card);
  });
}
function cicloCardView(s) {
  const aberto = !!cicloAbertos[s.key];
  let h = '<div class="sem-section" style="margin-top:14px;"><div class="sem-header" style="background:linear-gradient(135deg,' + s.cor1 + ',' + s.cor2 + ');border-radius:' + (aberto ? 'var(--r) var(--r) 0 0' : 'var(--r)') + ';cursor:pointer;position:relative;" onclick="cicloToggle(\'' + s.key + '\')"><h3 style="padding-right:30px;">📅 ' + esc(s.titulo) + '</h3><div class="period">' + fmtPeriodoCiclo(s) + '</div><span style="position:absolute;top:11px;right:12px;color:#fff;font-size:13px;transform:rotate(' + (aberto ? 180 : 0) + 'deg);">▾</span></div>';
  if (aberto) {
    const ext = eventosOrdenados().filter(e => e.externa && (!s.ini || e.dataISO >= s.ini) && (!s.fim || e.dataISO <= s.fim));
    h += '<div class="sem-body"><div class="section-label" style="margin-bottom:7px;">Blocos-foco do semestre</div><div class="sem-blocks">' +
      (s.blocos.filter(Boolean).map(id => { const b = BLOCKS.find(x => x.id === id); if (!b) return ''; const cor = (EIXOS[b.eixo] || {}).cor || '#666'; return '<div class="sem-block-row" style="background:' + cor + '16;border-left:4px solid ' + cor + ';"><span class="sem-block-name">' + esc(b.name) + '</span></div>'; }).join('') || '<div style="font-size:11px;color:var(--muted);">Nenhum bloco definido ainda.</div>') + '</div>' +
      '<div class="sem-special"><div class="section-label" style="margin-bottom:7px;">📍 Atividades externas</div>' +
      (ext.length ? ext.map(e => '<div class="sem-special-item"><span class="sem-special-icon">📍</span><div><strong>' + new Date(e.dataISO + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ':</strong> ' + esc(e.nome) + '</div></div>').join('') : '<div style="font-size:11px;color:var(--muted);">Nenhuma atividade externa marcada ainda. Marque o toggle "🌍 Atividade externa" ao criar uma atividade no Calendário.</div>') + '</div>' +
      (s.metas.length ? '<div class="milestone-box"><div class="section-label" style="margin-bottom:7px;">Metas</div>' + s.metas.map(m => '<div class="milestone-item"><span class="milestone-star">' + esc(m.icone) + '</span><div style="flex:1;">' + esc(m.texto) + '</div></div>').join('') + '</div>' : '') + '</div>';
  }
  return h + '</div>';
}
function getExtra(eid){ if (!CAL_EXTRAS[eid]) CAL_EXTRAS[eid] = {link:'', resposta:''}; return CAL_EXTRAS[eid]; }
function salvarLinkEvento(eid, v){ getExtra(eid).link = v; saveState(); }
function salvarRespostaEvento(eid, v){ getExtra(eid).resposta = v; saveState(); }
function tamAnexoCiclo(b){ b = Number(b) || 0; return b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB'; }
async function anexoCicloEnviar(eid, file){
  if (!file) return;
  let att;
  try { att = await V2.comEspera(V2.subirAnexo(file, SECAO + '/eventos/' + V2.nomeSeguro(String(eid)))); }
  catch (err) { alert(err.message || 'Erro ao enviar o arquivo. Tente novamente.'); return; }
  getExtra(eid).anexo = att; saveState(); anexoCicloUI(eid);
}
function anexoCicloRemover(eid){
  const ex = getExtra(eid); if (ex.anexo) V2.removerAnexo(ex.anexo);
  ex.anexo = null; saveState(); anexoCicloUI(eid);
}
function anexoCicloUI(eid){
  const el = document.getElementById('anexoArea-' + eid); if (!el) return;
  const ex = getExtra(eid);
  if (ex.anexo) {
    el.innerHTML = '<div class="anexo-arquivo-row"><div class="anexo-arquivo-info"><div class="anexo-arquivo-nome">📎 ' + esc(ex.anexo.name) + '</div><div class="anexo-arquivo-tam">' + tamAnexoCiclo(ex.anexo.size) + '</div></div>' +
      '<button class="anexo-btn" style="background:var(--azul,#2A5C9A);color:#fff;" onclick="V2.baixarAnexo(getExtra(\'' + eid + '\').anexo)">👁</button>' +
      '<button class="anexo-btn" style="background:#E74C3C;color:#fff;" onclick="anexoCicloRemover(\'' + eid + '\')">✕</button></div>';
  } else {
    el.innerHTML = '<label class="anexo-upload-label"><input type="file" onchange="anexoCicloEnviar(\'' + eid + '\',this.files[0])"><span style="font-size:14px;">📎</span><span style="font-size:10px;color:var(--muted);">Anexar arquivo (máx. 3MB)</span></label>';
  }
}
function exportarPresencaCiclo(eid){
  const ev = eventos[eid]; if (!ev) return;
  const pt = String(ev.dataISO || '').split('-'), dataFmt = pt.length === 3 ? pt[2] + '/' + pt[1] + '/' + pt[0] : (ev.dataISO || '');
  let txt = 'LISTA DE PRESENÇA\n================\n\n';
  txt += 'Atividade: ' + (ev.nome || '') + '\nData: ' + dataFmt + '\n';
  if (ev.local) txt += 'Local: ' + ev.local + '\n';
  if (ev.responsavel) txt += 'Responsável(is): ' + ev.responsavel + '\n';
  if (ev.txt) txt += 'Descrição: ' + ev.txt + '\n';
  const ex = CAL_EXTRAS[eid];
  if (ex) {
    if (ex.link) txt += 'Link: ' + ex.link + '\n';
    if (ex.anexo) txt += 'Anexo: ' + ex.anexo.name + '\n';
    if (ex.resposta) txt += 'Avaliação da atividade: ' + ex.resposta + '\n';
  }
  const pres = [], aus = [];
  actJ().forEach(({ yid, i }) => { const v = PRESENCA[eid] ? PRESENCA[eid][yid] : undefined; if (v === 1) pres.push(JNOMES[i]); else aus.push(JNOMES[i]); });
  txt += '\nPRESENTES (' + pres.length + '/' + actJ().length + '):\n' + (pres.length ? pres.map(n => '  [x] ' + n + '\n').join('') : '  (nenhum registrado)\n');
  txt += '\nAUSENTES (' + aus.length + '/' + actJ().length + '):\n' + (aus.length ? aus.map(n => '  [ ] ' + n + '\n').join('') : '  (nenhum)\n');
  const itens = (Array.isArray(ev.itens) ? ev.itens : Object.values(ev.itens || {})).map(b => getBlock(b)).filter(Boolean);
  if (itens.length) txt += '\nITENS DE PROGRESSÃO TRABALHADOS:\n' + itens.map(b => '  • ' + b.name + '\n').join('');
  const url = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url;
  a.download = 'presenca_' + (ev.dataISO || 'sem-data') + '_' + String(ev.nome || 'atividade').replace(/[^a-zA-Z0-9]+/g, '_') + '.txt';
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  eventoMenuAbertoId = null; renderCal();
}
function toggleAddEvento(forcar){
  const body = $('addEventoBody'); const abrir = forcar === undefined ? body.style.display === 'none' : !!forcar;
  body.style.display = abrir ? 'flex' : 'none';
  $('chevAddEvento').style.transform = abrir ? 'rotate(180deg)' : '';
  if (abrir) renderItensPicker();
}
function toggleItensPicker(){ const p = $('eventoItensPicker'); const abrir = p.style.display === 'none'; p.style.display = abrir ? 'block' : 'none'; $('chevItensPicker').style.transform = abrir ? 'rotate(180deg)' : ''; if (abrir) renderItensPicker(); }
function atualizarResumoItens(){
  $('resumoItensPicker').textContent = itensSelecionados.length ? itensSelecionados.length + ' bloco(s) selecionado(s)' : 'Nenhum bloco selecionado';
}
function renderItensPicker(){
  const p = $('eventoItensPicker');
  p.innerHTML = Object.keys(EIXOS).map(k => `<div class="eixo-picker-header-sr" style="background:${EIXOS[k].cor};color:#fff;">${esc(EIXOS[k].label)}</div>` +
    EIXOS[k].blockIds.map(bid => { const sel = itensSelecionados.includes(bid); return `<div class="item-row-sr" onclick="toggleItemEvento('${bid}')"><div class="item-check-sr ${sel?'sel':''}">${sel?'✓':''}</div><div class="item-text-sr">${esc(getBlock(bid).name)}</div></div>`; }).join('')).join('');
  atualizarResumoItens();
}
function toggleItemEvento(bid){ const i = itensSelecionados.indexOf(bid); if (i >= 0) itensSelecionados.splice(i,1); else itensSelecionados.push(bid); renderItensPicker(); }
function limparFormEvento(){
  V2_POPUP.fechar();
  ['eventoData','eventoNome','eventoLocal','eventoResp','eventoTxt'].forEach(id => $(id).value = '');
  $('eventoFmt').value = 'C'; $('eventoExterna').checked = false; itensSelecionados = []; eventoEditandoId = null;
  $('btnSalvarEvento').textContent = '+ Adicionar atividade'; $('tituloFormEvento').textContent = '+ Adicionar atividade'; $('btnCancelarEvento').style.display = 'none';
  atualizarResumoItens();
}
function salvarEvento(){
  const dataISO = $('eventoData').value, nome = $('eventoNome').value.trim();
  if (!dataISO || !nome) { alert('Informe a data e o nome da atividade.'); return; }
  const id = eventoEditandoId || ('ev_' + Date.now());
  eventos[id] = { id, dataISO, nome, local: $('eventoLocal').value.trim(), fmt: $('eventoFmt').value, externa: $('eventoExterna').checked,
    itens: itensSelecionados.slice(), responsavel: $('eventoResp').value.trim(), txt: $('eventoTxt').value.trim() };
  limparFormEvento(); toggleAddEvento(false);
  saveState(); renderCal();
}
function editarEvento(id){
  const ev = eventos[id]; if (!ev) return;
  eventoMenuAbertoId = null; eventoEditandoId = id;
  $('eventoData').value = ev.dataISO || ''; $('eventoNome').value = ev.nome || ''; $('eventoLocal').value = ev.local || '';
  $('eventoFmt').value = ev.fmt || 'C'; $('eventoExterna').checked = !!ev.externa; $('eventoResp').value = ev.responsavel || ''; $('eventoTxt').value = ev.txt || '';
  itensSelecionados = Array.isArray(ev.itens) ? ev.itens.slice() : Object.values(ev.itens || {});
  $('btnSalvarEvento').textContent = '💾 Salvar alterações'; $('tituloFormEvento').textContent = '✏️ Editando atividade'; $('btnCancelarEvento').style.display = 'block';
  toggleAddEvento(true); renderCal(); V2_POPUP.abrir('cabecalhoAddEvento', cancelarEdicaoEvento, ['btnSalvarEvento', 'btnCancelarEvento']);
}
function cancelarEdicaoEvento(){ limparFormEvento(); toggleAddEvento(false); renderCal(); }
function removerEvento(id){
  const ev = eventos[id]; if (!ev) return;
  if (!confirm('Excluir a atividade "' + ev.nome + '"? A lista de presença dela também será apagada.')) return;
  if (CAL_EXTRAS[id] && CAL_EXTRAS[id].anexo) { try { V2.removerAnexo(CAL_EXTRAS[id].anexo); } catch (e) {} }
  delete eventos[id]; delete PRESENCA[id]; delete CAL_EXTRAS[id]; eventoMenuAbertoId = null;
  saveState(); renderCal();
}
function toggleEventoMenu(id){ eventoMenuAbertoId = eventoMenuAbertoId === id ? null : id; renderCal(); }
function togglePresenca(eid, yid){
  if (!PRESENCA[eid]) PRESENCA[eid] = {};
  const cur = PRESENCA[eid][yid];
  if (cur === undefined || cur === null) PRESENCA[eid][yid] = 1;
  else if (cur === 1) PRESENCA[eid][yid] = 0;
  else delete PRESENCA[eid][yid];
  saveState(); fillPresencaGrid(eid); renderPresencaSummary();
}
function marcarTodosPresentes(eid, presente){
  if (!PRESENCA[eid]) PRESENCA[eid] = {};
  actJ().forEach(({yid}) => { if (presente) PRESENCA[eid][yid] = 1; else delete PRESENCA[eid][yid]; });
  saveState(); fillPresencaGrid(eid); renderPresencaSummary();
}
function toggleJustificativa(eid, yid){
  let l = JUSTIFICATIVAS_SR[yid]; if (!Array.isArray(l)) l = l ? Object.values(l) : [];
  const i = l.indexOf(eid); if (i >= 0) l.splice(i,1); else l.push(eid);
  JUSTIFICATIVAS_SR[yid] = l; saveState(); fillPresencaGrid(eid); renderPresencaSummary();
}
function justificadas(yid){ const l = JUSTIFICATIVAS_SR[yid]; return Array.isArray(l) ? l : (l ? Object.values(l) : []); }
function toggleResumoPresencas(){ resumoAberto = !resumoAberto; persistir('resumoPresencasAberto', resumoAberto); renderPresencaSummary(); }
function renderCal(){
  const list = $('cal-lista'); list.innerHTML = '';
  const evs = eventosOrdenados();
  if (!evs.length) { list.innerHTML = '<div class="cla-vazio"><span class="ico">📅</span>Nenhuma atividade cadastrada ainda.<br>Use <strong>+ Adicionar atividade</strong> acima.</div>'; renderPresencaSummary(); return; }
  let mesAtual = '', n = 0;
  evs.forEach(ev => {
    n++;
    const d = new Date((ev.dataISO || '') + 'T12:00:00'); const valida = !isNaN(d);
    const mes = valida ? ev.dataISO.slice(0,7) : 'sem-data';
    if (mes !== mesAtual) {
      mesAtual = mes;
      const h = document.createElement('div'); h.className = 'cal-section-hdr'; h.style.marginTop = list.children.length ? '20px' : '';
      h.textContent = '📅 ' + (valida ? d.toLocaleDateString('pt-BR', {month:'long', year:'numeric'}) : 'Sem data');
      list.appendChild(h);
    }
    const eid = ev.id, fmt = ev.fmt || 'C';
    const itens = Array.isArray(ev.itens) ? ev.itens : Object.values(ev.itens || {});
    const card = document.createElement('div'); card.className = 'cal-card'; card.id = 'evcard-' + eid; card.style.flexDirection = 'column'; card.style.margin = '0 12px 8px';
    const tags = itens.map(b => getBlock(b)).filter(Boolean).map(b => `<span class="bloco-tag">📌 ${esc(b.name)}</span>`).join('');
    const menu = eventoMenuAbertoId === eid;
    const main = document.createElement('div'); main.style.cssText = 'display:flex;';
    main.innerHTML = `<div class="cal-strip strip-normal"><div class="strip-idx">${n}</div><div class="strip-day" style="font-size:18px">${valida ? String(d.getDate()).padStart(2,'0') : '--'}</div><div class="strip-mon">${valida ? MESES[d.getMonth()] : ''}</div></div>
      <div class="cal-body" style="flex:1;position:relative;">
        <button class="evento-menu-btn-sr" style="position:absolute;top:0;right:0;" onclick="event.stopPropagation();toggleEventoMenu('${eid}')">⋮</button>
        <div style="padding-right:20px;">
          <div style="font-size:12px;font-weight:800;color:var(--vinho);margin-bottom:3px;">${ev.externa ? '<span class="externa-badge-sr">🌍 Externa</span>' : ''}${esc(ev.nome)}</div>
          ${ev.local ? `<div style="font-size:10px;color:var(--muted);margin-bottom:2px;">📍 ${esc(ev.local)}</div>` : ''}
          ${ev.responsavel ? `<div style="font-size:10px;color:var(--muted);margin-bottom:4px;">👤 ${esc(ev.responsavel)}</div>` : ''}
          <div class="cal-meta"><span class="fmt-badge fmt-${FMT_CLASSE[fmt] || 'T'}" title="${esc(FMT_NOME[fmt] || '')}">${esc(fmt)}</span>${tags}</div>
          ${ev.txt ? `<div class="cal-text">${esc(ev.txt)}</div>` : ''}
        </div>
        ${menu ? `<div class="evento-dropdown-sr" onclick="event.stopPropagation()"><button onclick="editarEvento('${eid}')">✏️ Editar</button><button onclick="exportarPresencaCiclo('${eid}')">📄 Exportar presença</button><button class="remover" onclick="removerEvento('${eid}')">🗑️ Excluir</button></div>` : ''}
      </div>`;
    card.appendChild(main);
    const det = document.createElement('details'); det.style.cssText = 'border-top:1px solid #F0EDE8;';
    det.innerHTML = `<summary style="cursor:pointer;padding:7px 11px;font-size:10px;font-weight:700;color:var(--muted);list-style:none;display:flex;align-items:center;gap:6px;user-select:none;"><span>📋 Lista de Presença</span><span id="pb-${eid}" style="margin-left:auto;"></span><span style="font-size:9px;">▼</span></summary><div style="padding:6px 11px 10px;"><div style="display:flex;flex-direction:column;gap:2px;" id="pg-${eid}"></div></div>`;
    card.appendChild(det);
    const ex = getExtra(eid), lk = linkSeguro(ex.link);
    const det2 = document.createElement('details'); det2.style.cssText = 'border-top:1px solid #F0EDE8;';
    det2.innerHTML = `<summary style="cursor:pointer;padding:7px 11px;font-size:10px;font-weight:700;color:var(--muted);list-style:none;display:flex;align-items:center;gap:6px;user-select:none;"><span>📎 Anexo, link e avaliação</span><span style="font-size:9px;margin-left:auto;">▼</span></summary>
      <div style="padding:6px 11px 12px;display:flex;flex-direction:column;gap:8px;">
        <div><div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:var(--muted);margin-bottom:4px;">Link (Google Drive, fotos, documento etc.)</div>
          <input type="url" class="extra-link-input" placeholder="https://drive.google.com/..." value="${esc(ex.link || '')}" onchange="salvarLinkEvento('${eid}',this.value)">
          ${lk ? `<a class="evento-link-sr" href="${esc(lk)}" target="_blank" rel="noopener" style="display:inline-block;margin-top:4px;">🔗 Abrir link</a>` : ''}</div>
        <div><div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:var(--muted);margin-bottom:4px;">Anexar arquivo (máx. 3MB)</div><div id="anexoArea-${eid}"></div></div>
        <div><div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:var(--muted);margin-bottom:4px;">Como foi a atividade? Relato e observações</div>
          <textarea class="extra-resposta-input" rows="3" placeholder="Escreva aqui..." onchange="salvarRespostaEvento('${eid}',this.value)">${esc(ex.resposta || '')}</textarea></div>
      </div>`;
    card.appendChild(det2);
    list.appendChild(card);
    fillPresencaGrid(eid); anexoCicloUI(eid);
  });
  renderPresencaSummary();
}
function calcAge(bornStr, today){
  const b = new Date(bornStr + 'T12:00:00');
  let y = today.getFullYear() - b.getFullYear(), m = today.getMonth() - b.getMonth(), d = today.getDate() - b.getDate();
  if (d < 0) m--; if (m < 0) { y--; m += 12; }
  return {years:y, months:m};
}
function dataEm(bornStr, anos){ const b = new Date(bornStr + 'T12:00:00'); return new Date(b.getFullYear() + anos, b.getMonth(), b.getDate(), 12); }
function diasAte(d, today){ return Math.ceil((d - today) / 86400000); }
function fmtDate(d){ return d.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit', year:'numeric'}); }
function timeStr(days){
  if (days <= 0) return 'Prazo encerrado';
  const tm = Math.floor(days / 30.44), y = Math.floor(tm / 12), m = tm % 12;
  if (y > 0 && m > 0) return `${y} ano${y>1?'s':''} e ${m} mês${m!==1?'es':''}`;
  if (y > 0) return `${y} ano${y>1?'s':''}`;
  if (m > 0) return `${m} mês${m!==1?'es':''}`;
  return `${days} dia${days!==1?'s':''}`;
}
function timeColor(days, maxDays){
  if (days <= 0) return {fg:'#95A5A6', bg:'#F5F5F5', border:'#CCCCCC'};
  const hue = Math.round(Math.min(1, Math.max(0, days / maxDays)) * 120);
  return {fg:`hsl(${hue},65%,38%)`, bg:`hsl(${hue},60%,95%)`, border:`hsl(${hue},55%,60%)`};
}
function hideModal(){ $('youth-modal').classList.remove('open'); }
function verObservacao(yid){
  const y = YOUTH_DATA.find(v => v.id === yid); if (!y) return;
  $('obsModalTitulo').textContent = '📋 ' + y.name; $('obsModalTexto').textContent = y.observacoes || 'Nenhuma observação registrada.';
  $('obsModalOv').classList.add('open');
}
function fecharObservacao(){ $('obsModalOv').classList.remove('open'); }
function archiveYouth(yid){
  const y = YOUTH_DATA.find(v => v.id === yid); if (!y) return;
  if (!confirm('Arquivar ' + y.name + '? O histórico é mantido e dá para restaurar depois.')) return;
  y.archived = true; syncJovens(); saveState(); renderAllTabs();
}
function unarchiveYouth(yid){ const y = YOUTH_DATA.find(v => v.id === yid); if (!y) return; y.archived = false; syncJovens(); saveState(); renderAllTabs(); }
function setMarcoData(yid, k, v){
  if (!INSIGNIA_BP[yid]) INSIGNIA_BP[yid] = {};
  if (v) INSIGNIA_BP[yid][k] = v; else delete INSIGNIA_BP[yid][k];
  saveState(); preservarScroll(renderBP);
}
function toggleMarco(yid, k){
  const atual = INSIGNIA_BP[yid]?.[k];
  setMarcoData(yid, k, atual ? '' : new Date().toISOString().slice(0,10));
}
function salvarNotaExpedicao(yid, v){ if (!INSIGNIA_BP[yid]) INSIGNIA_BP[yid] = {}; INSIGNIA_BP[yid].notaExpedicao = v; saveState(); }
function relatorioTropaSecao() { V2.abrirRelatorioTropa(dadosRelatorioTropa()); }
function onDataSaved(){
  clearTimeout(_savedTimer);
  const el = $('save-status'); if (el) el.textContent = '● Salvando…';
  _savedTimer = setTimeout(() => { const t = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', second:'2-digit'}); if (el) el.textContent = '✓ Salvo automaticamente às ' + t; }, 350);
}
async function saveAll(){
  clearTimeout(_savedTimer); await saveState();
  const t = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', second:'2-digit'});
  const el = $('save-status'); if (el) el.textContent = '✓ Dados salvos às ' + t;
  const btn = $('save-main-btn');
  if (btn) { const o = btn.textContent; btn.textContent = '✓ Salvo!'; btn.style.background = '#27AE60'; btn.style.color = '#fff'; setTimeout(() => { btn.textContent = o; btn.style.background = ''; btn.style.color = ''; }, 2000); }
}
function showTab(id, btn){
  document.querySelectorAll('.tab-content').forEach(t => t.classList.toggle('active', t.id === id));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
  persistir('aba', id); window.scrollTo(0, 0);
}
function restaurarUltimaAba(){
  const id = restaurar('aba', 'prog');
  const btn = document.querySelector('.tab-btn[data-tab="' + id + '"]') || document.querySelector('.tab-btn');
  showTab(btn.dataset.tab, btn);
  if (btn.dataset.tab === 'alm') V2_ALMOX.abrir();
  if (btn.dataset.tab === 'fin') V2_FIN.abrir();
}

/* ============================================================
   Navegação em dois níveis das seções: grupos (Seção, Calendário, Gestão) e, abaixo, as abas de cada grupo.
   Não altera a lógica das abas: só mostra/esconde os botões já existentes e acompanha qual está ativo.
   Uso: V2_NAVG({ nav:'nav.tabs', embrulhar:true, grupos:[{ rotulo:'👥 Seção', botoes:['seletor1','seletor2'] }, ...] })
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return; // no service worker não há tela
  function css() {
    if (document.getElementById('v2NavgCss')) return;
    var st = document.createElement('style'); st.id = 'v2NavgCss';
    st.textContent = '.grp-wrap{position:sticky;top:0;z-index:200;background:var(--bg,#f0ede8)}.grp-wrap>.tabs{position:static}'
      + '.grp-bar{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px;padding:10px 12px 8px;background:var(--bg,#f0ede8)}'
      + '.grp-btn{min-width:0;padding:10px 4px;border-radius:12px;border:1.5px solid var(--border,#ddd);background:var(--card,#fff);color:var(--text,#1a1a1a);font-weight:800;font-size:clamp(11px,3.3vw,13px);line-height:1.15;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;text-align:center;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08);transition:background .2s,color .2s,padding .2s}'
      + '.grp-btn.on{background:var(--vinho,#1b6e3a);color:#fff;border-color:var(--vinho,#1b6e3a);box-shadow:0 3px 8px rgba(0,0,0,.2)}'
      + '.grp-oculto{display:none !important}'
      + '.grp-wrap:has(.compacto) .grp-btn,.cabecalho-fixo:has(.compacto) .grp-btn{padding:6px 6px;font-size:12px}.grp-wrap:has(.compacto) .grp-bar,.cabecalho-fixo:has(.compacto) .grp-bar{padding:6px 12px 4px}';
    document.head.appendChild(st);
  }
  root.V2_NAVG = function (o) {
    var nav = typeof o.nav === 'string' ? document.querySelector(o.nav) : o.nav;
    if (!nav || nav.dataset.navg) return;
    nav.dataset.navg = '1'; css();
    var gs = o.grupos.map(function (g) {
      return { rotulo: g.rotulo, botoes: g.botoes.map(function (s) { return typeof s === 'string' ? document.querySelector(s) : s; }).filter(Boolean), ultimo: null, el: null };
    }).filter(function (g) { return g.botoes.length; });
    if (gs.length < 2) return;
    gs.forEach(function (g) { g.botoes.forEach(function (b) { nav.appendChild(b); }); }); // deixa as abas na ordem dos grupos
    var bar = document.createElement('div'); bar.className = 'grp-bar';
    gs.forEach(function (g, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'grp-btn'; g.el = b; var pr = g.rotulo.split(' '); b.innerHTML = '<span style="flex:none">' + pr.shift() + '</span><span style="min-width:0;overflow-wrap:anywhere">' + pr.join(' ').replace('/', '/&#8203;') + '</span>';
      b.onclick = function () {
        var alvo = g.ultimo && g.botoes.indexOf(g.ultimo) >= 0 ? g.ultimo : null;
        if (!alvo) { sem(); alvo = g.botoes.filter(visivel)[0]; com(); }
        if (alvo) alvo.click();
        atualizar();
      };
      bar.appendChild(b);
    });
    var pai = nav.parentNode;
    if (o.embrulhar) { var w = document.createElement('div'); w.className = 'grp-wrap'; pai.insertBefore(w, nav); w.appendChild(bar); w.appendChild(nav); }
    else pai.insertBefore(bar, nav);
    function visivel(b) { return getComputedStyle(b).display !== 'none'; }
    function sem() { gs.forEach(function (g) { g.botoes.forEach(function (b) { b.classList.remove('grp-oculto'); }); }); }
    var ativoG = null;
    function com() { gs.forEach(function (g) { g.botoes.forEach(function (b) { b.classList.toggle('grp-oculto', g !== ativoG); }); }); }
    function atualizar() {
      sem();
      var vis = gs.filter(function (g) { return g.botoes.some(visivel); });
      if (vis.length < 2) { bar.style.display = 'none'; return; }   // ex.: visão dos pais, só calendário e ciclo
      bar.style.display = ''; bar.style.setProperty('--n', vis.length);
      var ativo = null;
      gs.forEach(function (g) { g.botoes.forEach(function (b) { if (b.classList.contains('active')) { ativo = g; g.ultimo = b; } }); });
      ativoG = ativo && vis.indexOf(ativo) >= 0 ? ativo : vis[0];
      gs.forEach(function (g) { g.el.classList.toggle('on', g === ativoG); g.el.style.display = vis.indexOf(g) >= 0 ? '' : 'none'; });
      com();
    }
    var ult = null;
    var mo = new MutationObserver(function () {
      var a = null; gs.forEach(function (g) { g.botoes.forEach(function (b) { if (b.classList.contains('active')) a = b; }); });
      if (a !== ult) { ult = a; atualizar(); }
    });
    gs.forEach(function (g) { g.botoes.forEach(function (b) { mo.observe(b, { attributes: true, attributeFilter: ['class'] }); }); });
    atualizar(); setTimeout(atualizar, 400); setTimeout(atualizar, 1500); window.addEventListener('load', atualizar);
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* Ícones dos eixos: o mesmo desenho da Tropa Escoteira em qualquer seção ([data-eixo-ico="hv|ma|pd|sb"]). */
(function (root) {
  if (typeof document === 'undefined') return; // no service worker não há tela
  function preencher() {
    if (!root.V2_BLOCOS || !root.V2_BLOCOS.EIXOS) return;
    if (!document.getElementById('v2EixoIcoCss')) { var st = document.createElement('style'); st.id = 'v2EixoIcoCss'; st.textContent = '.eixo-icone-mini{width:24px;height:24px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.eixo-icone-mini svg{width:62%;height:62%}'; document.head.appendChild(st); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-eixo-ico]'), function (el) {
      var e = root.V2_BLOCOS.EIXOS.filter(function (x) { return x.id === el.getAttribute('data-eixo-ico'); })[0];
      if (e && !el.firstChild) { el.style.background = e.cor; el.innerHTML = e.icone; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preencher); else preencher();
  window.addEventListener('load', preencher);
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Fichas de pessoas — nome social, data de promessa, contato de emergência (jovens e chefes) + avisos de aniversário/promessa.
   Dados em /pessoas/<secao>/<idJovem> e /pessoas/chefes/<uid>. Uso por seção:
     V2_PESSOAS.montar({ secao:'escoteira', container:'pagina-fichas', jovens:()=>paxtuEstado().jovens, aplicarNome:(id,nome)=>{...} }); V2_PESSOAS.abrir();
   Diretoria: V2_PESSOAS.montarDiretoria({ container:'fichas-box' }); V2_PESSOAS.abrirDiretoria();
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return;
  var NOMES_SEC = { alcateia: '🐺 Alcateia', escoteira: '⚜️ Tropa Escoteira', senior: '🧭 Tropa Sênior', cla: '🦉 Clã Pioneiro', diretoria: '🏛️ Diretoria' };
  var SECS = ['alcateia', 'escoteira', 'senior', 'cla'];
  var cfg = null, dir = null, dados = {}, chefesEq = {}, filtro = '';

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function url(sub) { return urlComAuthFirebase(root.V2_CONFIG.DB_URL + '/pessoas' + (sub || '') + '.json'); }
  function dataBR(d) { var p = String(d || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function sessao() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function ehDir() { var s = sessao(); return s.admin === true || s.tropa === 'diretoria' || s.tropa2 === 'diretoria'; }
  function nomeTela(p, nome) { return (p && p.nomeSocial) || nome || ''; }
  function temSobrenome(n) { return String(n || '').trim().split(/\s+/).filter(Boolean).length >= 2; }

  // ---- datas ----
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  // a atividade é sempre no sábado: a semana vai de domingo a sábado e o aviso vale até o sábado
  function semanaAtual(ref) { var r = ref || new Date(), d = new Date(r.getFullYear(), r.getMonth(), r.getDate()), ini = new Date(d); ini.setDate(d.getDate() - d.getDay()); var fim = new Date(ini); fim.setDate(ini.getDate() + 6); return { ini: ini, fim: fim }; }
  function ocorrencia(dataIso, ano) { var p = String(dataIso || '').split('-'); if (p.length !== 3) return null; var m = +p[1] - 1, dia = +p[2]; if (m === 1 && dia === 29 && !(ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0))) dia = 28; return new Date(ano, m, dia); }
  function anosEntre(dataIso, ano) { return ano - +String(dataIso).split('-')[0]; }
  function emSemana(dataIso, sem) {
    if (!dataIso) return null;
    var a = sem.ini.getFullYear(), cand = [ocorrencia(dataIso, a), ocorrencia(dataIso, a + 1)];
    for (var i = 0; i < cand.length; i++) if (cand[i] && cand[i] >= sem.ini && cand[i] <= sem.fim) return cand[i];
    return null;
  }
  function tempoDesde(dataIso) {
    if (!dataIso) return '';
    var p = dataIso.split('-'), h = new Date(), m = (h.getFullYear() - +p[0]) * 12 + (h.getMonth() - (+p[1] - 1)) - (h.getDate() < +p[2] ? 1 : 0);
    if (m < 0) return '';
    var a = Math.floor(m / 12), mm = m % 12; return (a ? a + (a === 1 ? ' ano' : ' anos') : '') + (a && mm ? ' e ' : '') + (mm || !a ? mm + (mm === 1 ? ' mês' : ' meses') : '');
  }
  // lista de avisos da semana para um conjunto de pessoas [{nome, nasc, promessa, tipo}]
  function avisos(pessoas, ref) {
    var sem = semanaAtual(ref), out = [];
    pessoas.forEach(function (p) {
      var d = emSemana(p.nasc, sem);
      if (d) out.push({ quando: d, tipo: 'aniv', nome: p.nome, texto: '🎂 ' + p.nome + ' faz ' + anosEntre(p.nasc, d.getFullYear()) + ' anos' });
      var pr = emSemana(p.promessa, sem);
      if (pr) { var a = anosEntre(p.promessa, pr.getFullYear()); if (a > 0) out.push({ quando: pr, tipo: 'prom', nome: p.nome, texto: '⭐ ' + p.nome + ': ' + a + (a === 1 ? ' ano' : ' anos') + ' de promessa — entregar a estrela' }); }
    });
    out.sort(function (x, y) { return x.quando - y.quando; });
    return out;
  }
  function cardAvisos(lista, tit) {
    if (!lista.length) return '<div class="v2p-aviso vazio">' + tit + ': nenhum aniversário ou estrela de promessa nesta semana.</div>';
    var dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    return '<div class="v2p-aviso"><b>' + tit + '</b> <span class="mini">(avise até sábado)</span>' + lista.map(function (a) { return '<div>' + esc(a.texto) + ' <span class="mini">· ' + dias[a.quando.getDay()] + ' ' + pad(a.quando.getDate()) + '/' + pad(a.quando.getMonth() + 1) + '</span></div>'; }).join('') + '</div>';
  }

  function injetarCss() {
    if ($('v2pCss')) return;
    var st = document.createElement('style'); st.id = 'v2pCss';
    st.textContent = '.v2p-conv td{background:rgba(249,168,37,.25)!important;cursor:help}.v2p-mf{margin-bottom:10px}.v2p-mf label{display:block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;opacity:.75;margin-bottom:4px}.v2p-mf input,.v2p-mf textarea{display:block;width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--border,#ccc);border-radius:8px;font:inherit;font-size:14px;background:var(--card,#fff);color:inherit;resize:vertical}.v2p{padding:12px 14px 80px}.v2p .mini{font-size:11px;opacity:.7}.v2p-aviso{background:rgba(255,193,7,.15);border:1px solid rgba(255,193,7,.5);border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13px;line-height:1.6}.v2p-aviso.vazio{background:transparent;border-color:var(--border,#ddd);opacity:.8}'
      + '.v2p-busca{width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#ddd);border-radius:10px;font-size:14px;margin-bottom:10px;background:var(--card,#fff);color:inherit}'
      + '.v2p-row{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card,#fff);border:1px solid var(--border,#ddd);border-radius:12px;margin-bottom:6px;cursor:pointer}.v2p-row b{flex:1;min-width:0}.v2p-tag{font-size:11px;border-radius:8px;padding:2px 7px;background:rgba(128,128,128,.18);white-space:nowrap}.v2p-tag.ok{background:rgba(27,110,58,.2)}.v2p-tag.falta{background:rgba(179,38,30,.18)}'
      + '.v2p-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100030;display:flex;align-items:center;justify-content:center;padding:14px}.v2p-box{background:var(--card,#fff);color:var(--text,#1a1a1a);border-radius:8px;padding:18px 16px;width:100%;max-width:460px;max-height:92vh;overflow:auto}'
      + '.v2p-box label{display:block;font-size:11px;font-weight:700;margin:10px 0 3px;opacity:.75;text-transform:uppercase}.v2p-box input,.v2p-box textarea,.v2p-box select{width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#ccc);border-radius:9px;font-size:15px;background:transparent;color:inherit}'
      + '.v2p-bt{border:1px solid var(--border,#ddd);background:var(--card,#fff);color:inherit;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;cursor:pointer}.v2p-bt.p{background:#1b6e3a;color:#fff;border-color:#1b6e3a}'
      + '.v2p-sec{margin:14px 0 6px;font-weight:800;font-size:14px}.v2p-tb{width:100%;border-collapse:collapse;font-size:12.5px}.v2p-tb td,.v2p-tb th{padding:6px 4px;border-bottom:1px solid var(--border,#ddd);text-align:left;vertical-align:top}';
    document.head.appendChild(st);
  }

  async function carregarSecao(sec) { try { var r = await fetch(url('/' + sec)); var d = await r.json(); dados[sec] = d && !d.error ? d : {}; } catch (e) { dados[sec] = dados[sec] || {}; } return dados[sec]; }
  async function gravar(sec, id, obj) {
    var r = await fetch(url('/' + sec + '/' + id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, obj, { atualizadoEm: new Date().toISOString() })) });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Sem permissão para gravar. Peça ao admin para atualizar as regras do banco.' : 'Falha ao gravar (' + r.status + ').');
    dados[sec] = dados[sec] || {}; dados[sec][id] = Object.assign(dados[sec][id] || {}, obj);
  }

  // ---- formulário (jovem ou chefe) ----
  function formulario(o) {
    // o: { sec, id, nome, nasc, p, chefe, podeNasc, aplicarNome, aoSalvar }
    var p = o.p || {}, ov = document.createElement('div'); ov.className = 'v2p-ov';
    var med = !o.chefe && root.V2_FICHAMED ? '<div class="v2p-sec">🩺 Ficha médica</div><button type="button" class="v2p-bt" id="v2pMedBt" style="width:100%">🩺 Abrir ficha médica</button>' : '';
    ov.innerHTML = '<div class="v2p-box"><div style="font-size:16px;font-weight:800">' + (o.chefe ? '👤 ' : '🧒 ') + esc(nomeTela(p, o.nome)) + '</div>'
      + (p.nomeSocial ? '<div class="mini" style="font-size:11px;opacity:.7">Nome: ' + esc(p.nomeCompleto || o.nome) + '</div>' : '')
      + '<label>Nome social (opcional — se preenchido, é o nome que aparece no sistema)</label><input id="v2pSocial" value="' + esc(p.nomeSocial || '') + '" autocomplete="off"' + (o.semSocial ? ' disabled' : '') + '>' + (o.semSocial ? '<div class="mini" style="font-size:11px;opacity:.7">O nome social do jovem é alterado pela chefia da seção.</div>' : '')
      + '<label>Data de nascimento</label><input id="v2pNasc" type="date" value="' + esc(o.nasc || p.nasc || '') + '"' + (o.podeNasc === false ? ' disabled' : '') + '>'
      + '<label>Data de promessa</label><input id="v2pProm" type="date" value="' + esc(p.promessa || '') + '"><div class="mini" id="v2pTempo">' + (p.promessa ? 'Tempo de promessa: ' + tempoDesde(p.promessa) : '') + '</div>'
      + '<div class="v2p-sec">🚑 Contato de emergência</div><label>Nome</label><input id="v2pEN" value="' + esc(p.emergNome || '') + '" autocomplete="off"><label>Telefone</label><input id="v2pET" inputmode="tel" value="' + esc(p.emergTel || '') + '"><label>Parentesco</label><input id="v2pER" value="' + esc(p.emergRel || '') + '" autocomplete="off">'
      + med + (root.V2_DIST ? '<div class="v2p-sec">🏅 Distintivos recebidos</div><div id="v2pDist"><div class="mini">Carregando…</div></div>' : '') + '<div id="v2pErro" style="display:none;color:#b3261e;font-size:12.5px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:16px"><button type="button" class="v2p-bt" id="v2pNao" style="flex:1">Cancelar</button><button type="button" class="v2p-bt p" id="v2pSim" style="flex:1">Salvar</button></div></div>';
    document.body.appendChild(ov);
    if (root.V2_DIST) root.V2_DIST.historicoHtml(o.chefe ? 'a' : 'j', o.id).then(function (h) { var el = $('v2pDist'); if (el) el.innerHTML = h; });
    $('v2pProm').addEventListener('input', function () { $('v2pTempo').textContent = this.value ? 'Tempo de promessa: ' + tempoDesde(this.value) : ''; });
    $('v2pNao').onclick = function () { ov.remove(); };
    if (med && root.V2_FICHAMED) $('v2pMedBt').onclick = function () { root.V2_FICHAMED.ver(o.sec, o.id, o.nome); };
    $('v2pSim').onclick = async function () {
      var b = this, er = $('v2pErro'); er.style.display = 'none';
      var social = $('v2pSocial').value.trim(), obj = { nomeSocial: social || null, promessa: $('v2pProm').value || null, emergNome: $('v2pEN').value.trim() || null, emergTel: $('v2pET').value.trim() || null, emergRel: $('v2pER').value.trim() || null };
      if (o.podeNasc !== false) obj.nasc = $('v2pNasc').value || null;
      if (social && !p.nomeCompleto) obj.nomeCompleto = o.nome;
      obj.nome = social ? (p.nomeCompleto || o.nome) : (p.nomeCompleto || o.nome);
      b.disabled = true;
      try {
        await gravar(o.sec, o.id, obj);
        if (o.aplicarNome) { var novo = social || p.nomeCompleto || o.nome; if (novo !== o.nome) await o.aplicarNome(o.id, novo); }
        ov.remove(); if (o.aoSalvar) o.aoSalvar();
      } catch (e) { er.textContent = e.message; er.style.display = 'block'; b.disabled = false; }
    };
  }

  // ---- painel da seção ----
  function listaJovens() { try { return (cfg.jovens() || []).filter(function (j) { return !j.arquivado; }); } catch (e) { return []; } }
  function desenhar() {
    var b = $(cfg.container); if (!b) return;
    var js = listaJovens(), d = dados[cfg.secao] || {};
    var pess = js.map(function (j) { var p = d[j.id] || {}; return { nome: nomeTela(p, j.nome), nasc: j.nasc || p.nasc, promessa: p.promessa }; });
    var f = filtro.toLowerCase();
    var linhas = js.filter(function (j) { return !f || nomeTela(d[j.id], j.nome).toLowerCase().indexOf(f) >= 0; }).sort(function (a, c) { return nomeTela(d[a.id], a.nome).localeCompare(nomeTela(d[c.id], c.nome), 'pt'); }).map(function (j) {
      var p = d[j.id] || {}, nasc = j.nasc || p.nasc;
      return '<div class="v2p-row" onclick="V2_PESSOAS._ed(\'' + esc(j.id).replace(/'/g, '') + '\')"><b>' + esc(nomeTela(p, j.nome)) + (p.nomeSocial ? ' <span class="mini">(' + esc(p.nomeCompleto || j.nome) + ')</span>' : '') + '</b>'
        + (nasc ? '<span class="v2p-tag">🎂 ' + dataBR(nasc).slice(0, 5) + '</span>' : '') + (p.promessa ? '<span class="v2p-tag">⭐ ' + tempoDesde(p.promessa) + '</span>' : '')
        + '<span class="v2p-tag ' + (p.emergTel ? 'ok' : 'falta') + '">🚑 ' + (p.emergTel ? 'ok' : 'falta') + '</span>' + (root.V2_FICHAMED ? '<span class="v2p-tag ' + (p.med && p.med.em ? 'ok' : '') + '">🩺 ' + (p.med && p.med.em ? 'ok' : '—') + '</span>' : '') + '</div>';
    }).join('');
    b.innerHTML = '<div class="v2p">' + cardAvisos(avisos(pess), 'Esta semana') + '<input class="v2p-busca" placeholder="Buscar pelo nome…" value="' + esc(filtro) + '" oninput="V2_PESSOAS._f(this.value)">' + (linhas || '<div class="mini">Nenhum jovem encontrado.</div>') + '</div>';
  }
  async function sincronizarNomes() {
    // mantém nome e nascimento de cada jovem em /pessoas (a Diretoria lê as listas daqui)
    var d = dados[cfg.secao] || {}, mapa = {}, mudou = false;
    listaJovens().forEach(function (j) {
      var p = d[j.id] || {};
      var nomeReal = p.nomeSocial ? (p.nomeCompleto || j.nome) : j.nome;
      if (p.nome !== nomeReal || (j.nasc && p.nasc !== j.nasc) || p.tela !== (p.nomeSocial || j.nome)) { mapa[j.id + '/nome'] = nomeReal; mapa[j.id + '/tela'] = p.nomeSocial || j.nome; if (j.nasc) mapa[j.id + '/nasc'] = j.nasc; mudou = true; }
    });
    if (!mudou) return;
    try { await fetch(url('/' + cfg.secao), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mapa) }); await carregarSecao(cfg.secao); } catch (e) {}
  }


  // ---- campos novos dentro do cadastro que cada seção já tem (jovem em edição) ----
  var ctxC = null;
  async function camposJovem(boxId, id, nomeAtual, inputNomeId) {
    var box = $(boxId); if (!box || !cfg) return; var sec = cfg.secao;
    if (!id) { box.innerHTML = '<div class="mini" style="margin-top:10px;opacity:.7">Salve o cadastro para preencher promessa, contato de emergência e ficha médica.</div>'; ctxC = null; return; }
    box.innerHTML = '<div class="mini" style="margin-top:10px">Carregando…</div>';
    if (!dados[sec]) await carregarSecao(sec);
    var p = (dados[sec] || {})[id] || {}, legal = p.nomeCompleto || nomeAtual;
    ctxC = { sec: sec, id: id, legal: legal, p: p, nomeInput: inputNomeId, box: boxId };
    var temMed = root.V2_FICHAMED;
    box.innerHTML = '<div class="v2p-sec" style="margin-top:14px">📇 Ficha do jovem</div>'
      + '<label style="font-size:11px;font-weight:700;opacity:.75;text-transform:uppercase;display:block;margin:8px 0 3px">Nome social (opcional — se preenchido, é o nome que aparece no sistema)</label><input id="v2pcSocial" value="' + esc(p.nomeSocial || '') + '" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#ccc);border-radius:8px;font-size:14px">'
      + '<label style="font-size:11px;font-weight:700;opacity:.75;text-transform:uppercase;display:block;margin:8px 0 3px">Data de promessa</label><input id="v2pcProm" type="date" value="' + esc(p.promessa || '') + '" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#ccc);border-radius:8px;font-size:14px"><div class="mini" id="v2pcTempo" style="font-size:11px;opacity:.7">' + (p.promessa ? 'Tempo de promessa: ' + tempoDesde(p.promessa) : '') + '</div>'
      + '<div class="v2p-sec">🚑 Contato de emergência</div>'
      + ['EN|Nome|emergNome|text', 'ET|Telefone|emergTel|tel', 'ER|Parentesco|emergRel|text'].map(function (c) { var q = c.split('|'); return '<label style="font-size:11px;font-weight:700;opacity:.75;text-transform:uppercase;display:block;margin:8px 0 3px">' + q[1] + '</label><input id="v2pc' + q[0] + '" type="' + q[3] + '" value="' + esc(p[q[2]] || '') + '" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#ccc);border-radius:8px;font-size:14px">'; }).join('')
      + (root.V2_DIST ? '<div class="v2p-sec">🏅 Distintivos recebidos</div><div id="v2pcDist"><div class="mini">Carregando…</div></div>' : '')
      + (temMed ? '<button type="button" id="v2pcMedBt" class="v2p-bt" style="margin-top:14px;width:100%">🩺 Abrir ficha médica ' + (p.med && p.med.em ? '<span class="mini">(enviada em ' + esc(dataBR(String(p.med.em).slice(0, 10))) + ')</span>' : '<span class="mini">(não enviada)</span>') + '</button>' : '');
    if (root.V2_DIST) root.V2_DIST.historicoHtml('j', id).then(function (h) { var el = $('v2pcDist'); if (el) el.innerHTML = h; });
    $('v2pcProm').addEventListener('input', function () { $('v2pcTempo').textContent = this.value ? 'Tempo de promessa: ' + tempoDesde(this.value) : ''; });
    $('v2pcSocial').addEventListener('input', function () { var ni = $(ctxC.nomeInput); if (ni) ni.value = this.value.trim() || ctxC.legal; });
    if (temMed) $('v2pcMedBt').onclick = function () { root.V2_FICHAMED.ver(sec, id, legal); };
  }
  // lê os campos (na hora) e grava em /pessoas; o botão Salvar do cadastro chama isto
  function salvarCampos() {
    var c = ctxC; if (!c || !$('v2pcSocial')) return Promise.resolve();
    var social = $('v2pcSocial').value.trim(), obj = { nomeSocial: social || null, promessa: $('v2pcProm').value || null, emergNome: $('v2pcEN').value.trim() || null, emergTel: $('v2pcET').value.trim() || null, emergRel: $('v2pcER').value.trim() || null, nome: c.legal, nomeCompleto: social ? c.legal : (c.p.nomeCompleto || null), tela: social || c.legal };
    return gravar(c.sec, c.id, obj).catch(function (e) { alert(e.message); });
  }
  function nomeParaChecar(nome) { return ctxC && $('v2pcSocial') && $('v2pcSocial').value.trim() ? ctxC.legal : nome; }

  // ---- painel da Diretoria ----
  async function carregarDir() {
    await Promise.all(SECS.map(carregarSecao));
    try { dir.conv = root.V2_CONV ? await root.V2_CONV.todas(SECS) : {}; } catch (e0) { dir.conv = {}; }
    try { var r = await fetch(url('/chefes')); var c = await r.json(); dados.chefes = c && !c.error ? c : {}; } catch (e) { dados.chefes = dados.chefes || {}; }
    try { var r2 = await fetch(urlComAuthFirebase(root.V2_CONFIG.DB_URL + '/equipe.json')); var e = await r2.json(); chefesEq = e && !e.error ? e : {}; } catch (e2) {}
  }
  function desenharDir() {
    var b = $(dir.container); if (!b) return;
    var todos = [], chefes = [];
    SECS.forEach(function (s) { Object.keys(dados[s] || {}).forEach(function (id) { var p = dados[s][id]; if (p && (p.nome || p.tela)) todos.push({ sec: s, id: id, p: p, nome: p.tela || p.nome }); }); });
    Object.keys(chefesEq).forEach(function (uid) { var u = chefesEq[uid], p = (dados.chefes || {})[uid] || {}; if (u && (u.registro || u.nome)) chefes.push({ uid: uid, u: u, p: p, nome: p.nomeSocial || u.nome || ('Registro ' + u.registro) }); });
    var sem = avisos(todos.map(function (t) { return { nome: t.nome + ' (' + (NOMES_SEC[t.sec] || t.sec).replace(/^\S+\s/, '') + ')', nasc: t.p.nasc, promessa: t.p.promessa }; }));
    var semCh = avisos(chefes.map(function (c) { return { nome: c.nome, nasc: c.p.nasc, promessa: c.p.promessa }; }));
    var h = '<div class="v2p">' + cardAvisos(semCh, 'Chefes — esta semana') + cardAvisos(sem, 'Jovens — esta semana');
    h += '<div class="v2p-sec">👤 Chefes e assistentes</div><table class="v2p-tb"><tr><th>Nome</th><th>Nasc.</th><th>Promessa</th><th>Emergência</th></tr>' + chefes.sort(function (a, c) { return a.nome.localeCompare(c.nome, 'pt'); }).map(function (c) {
      return '<tr onclick="V2_PESSOAS._edChefe(\'' + c.uid + '\')" style="cursor:pointer"><td><b>' + esc(c.nome) + '</b><br><span class="mini">' + esc(NOMES_SEC[c.u.tropa] || '') + '</span></td><td>' + esc(dataBR(c.p.nasc)) + '</td><td>' + esc(dataBR(c.p.promessa)) + (c.p.promessa ? '<br><span class="mini">' + tempoDesde(c.p.promessa) + '</span>' : '') + '</td><td>' + (c.p.emergTel ? esc((c.p.emergNome || '') + ' ' + c.p.emergTel) : '<span class="v2p-tag falta">falta</span>') + '</td></tr>';
    }).join('') + '</table>';
    SECS.forEach(function (s) {
      var l = todos.filter(function (t) { return t.sec === s; }).sort(function (a, c) { return a.nome.localeCompare(c.nome, 'pt'); });
      h += '<div class="v2p-sec">' + NOMES_SEC[s] + ' <span class="mini">(' + l.length + ')</span></div>' + (l.length ? '<table class="v2p-tb"><tr><th>Jovem</th><th>Nasc.</th><th>Promessa</th><th>Emergência</th></tr>' + l.map(function (t) {
        var mot = root.V2_CONV ? root.V2_CONV.motivos(((dir.conv || {})[t.sec] || {})[t.id]) : [];
        return '<tr' + (mot.length ? ' class="v2p-conv" title="' + esc('Conversar com ' + t.nome + ':\n• ' + mot.join('\n• ')) + '"' : '') + '><td><b>' + (mot.length ? '💬 ' : '') + esc(t.nome) + '</b></td><td>' + esc(dataBR(t.p.nasc)) + '</td><td>' + esc(dataBR(t.p.promessa)) + '</td><td>' + (t.p.emergTel ? esc((t.p.emergNome || '') + (t.p.emergRel ? ' (' + t.p.emergRel + ')' : '') + ' ' + t.p.emergTel) : '<span class="v2p-tag falta">falta</span>') + '</td></tr>';
      }).join('') + '</table>' : '<div class="mini">Ainda sem dados. A lista é preenchida quando a seção abre a aba Fichas.</div>');
    });
    b.innerHTML = h + '</div>';
  }

  root.V2_PESSOAS = {
    montar: function (o) { cfg = o; dir = null; injetarCss(); },
    campos: camposJovem, salvarDe: salvarCampos, nomeParaChecar: nomeParaChecar,
    importarFichas: async function () {
      if (!cfg || !root.V2_FICHAMED) return;
      var js = listaJovens().map(function (j) { return { id: j.id, nome: j.nome }; });
      root.V2_FICHAMED.importarGeral(cfg.secao, js, NOMES_SEC[cfg.secao] || cfg.secao, function () { desenhar(); });
    },
    exportarFichas: async function () {
      if (!cfg || !root.V2_FICHAMED) return;
      var d = await carregarSecao(cfg.secao);
      var js = listaJovens().map(function (j) { var p = d[j.id] || {}; return { id: j.id, nome: j.nome, nasc: j.nasc || p.nasc || '', emerg: p.emergNome || p.emergTel ? [p.emergNome, p.emergRel ? '(' + p.emergRel + ')' : '', p.emergTel].filter(Boolean).join(' ') : '', med: p.med || null }; });
      root.V2_FICHAMED.exportarSecao(cfg.secao, js, NOMES_SEC[cfg.secao] || cfg.secao);
    },
    abrir: async function () { if (!cfg || !$(cfg.container)) return; var b = $(cfg.container); if (b && !b.innerHTML) b.innerHTML = '<div class="v2p"><div class="mini">Carregando…</div></div>'; await carregarSecao(cfg.secao); desenhar(); await sincronizarNomes(); desenhar(); },
    montarDiretoria: function (o) { dir = o; cfg = null; injetarCss(); },
    abrirDiretoria: async function () { if (!dir) return; var b = $(dir.container); if (b && !b.innerHTML) b.innerHTML = '<div class="v2p"><div class="mini">Carregando…</div></div>'; await carregarDir(); desenharDir(); },
    _f: function (v) { filtro = v; desenhar(); var i = document.querySelector('.v2p-busca'); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } },
    _ed: function (id) {
      var j = listaJovens().filter(function (x) { return x.id === id; })[0]; if (!j) return;
      formulario({ sec: cfg.secao, id: id, nome: j.nome, nasc: j.nasc, p: (dados[cfg.secao] || {})[id], aplicarNome: cfg.aplicarNome, aoSalvar: function () { desenhar(); }, podeNasc: !j.nasc });
    },
    _edChefe: function (uid) {
      var u = chefesEq[uid]; if (!u) return;
      formulario({ sec: 'chefes', id: uid, nome: u.nome || ('Registro ' + u.registro), p: (dados.chefes || {})[uid], chefe: true, aoSalvar: function () { desenharDir(); } });
    },
    // ---- Diretoria: cartão ao passar o mouse e janela de edição, usados na aba Seções ----
    dirPreparar: async function () { if (!dir) dir = { container: null }; await carregarDir(); },
    dirAvisos: function () {
      var todos = [], chefes = [];
      SECS.forEach(function (s) { Object.keys(dados[s] || {}).forEach(function (id) { var p = dados[s][id]; if (p && (p.nome || p.tela)) todos.push({ nome: (p.tela || p.nome) + ' (' + (NOMES_SEC[s] || s).replace(/^\S+\s/, '') + ')', nasc: p.nasc, promessa: p.promessa }); }); });
      Object.keys(chefesEq).forEach(function (uid) { var u = chefesEq[uid], p = (dados.chefes || {})[uid] || {}; if (u && (u.registro || u.nome)) chefes.push({ nome: p.nomeSocial || u.nome || ('Registro ' + u.registro), nasc: p.nasc, promessa: p.promessa }); });
      return cardAvisos(avisos(chefes), 'Chefes, esta semana') + cardAvisos(avisos(todos), 'Jovens, esta semana');
    },
    _acha: function (t, sec, id, nome) {
      if (t === 'c') { var u = chefesEq[id] || {}; return { p: (dados.chefes || {})[id] || {}, nome: u.nome || nome, u: u, id: id }; }
      var d = dados[sec] || {}, k = id && d[id] ? id : null;
      if (!k) Object.keys(d).forEach(function (x) { var q = d[x]; if (!k && q && (q.tela === nome || q.nome === nome)) k = x; });
      var p = k ? d[k] : {}; return { p: p || {}, nome: (p && p.nome) || nome, id: k };
    },
    dirCartao: function (t, sec, id, nome) {
      var a = root.V2_PESSOAS._acha(t, sec, id, nome), p = a.p, l = [];
      var idade = p.nasc ? (function () { var h = new Date(), q = p.nasc.split('-'), n = h.getFullYear() - +q[0]; if (h.getMonth() + 1 < +q[1] || (h.getMonth() + 1 === +q[1] && h.getDate() < +q[2])) n--; return n; })() : null;
      if (p.nomeSocial) l.push('<div><span class="mini">Nome civil:</span> ' + esc(p.nomeCompleto || a.nome) + '</div>');
      l.push('<div>🎂 ' + (p.nasc ? esc(dataBR(p.nasc)) + ' · ' + idade + ' anos' : '<span class="mini">nascimento não informado</span>') + '</div>');
      l.push('<div>⭐ ' + (p.promessa ? esc(dataBR(p.promessa)) + ' · ' + esc(tempoDesde(p.promessa)) : '<span class="mini">promessa não informada</span>') + '</div>');
      l.push('<div>🚑 ' + (p.emergNome || p.emergTel ? esc([p.emergNome, p.emergRel ? '(' + p.emergRel + ')' : '', p.emergTel].filter(Boolean).join(' ')) : '<span class="mini">sem contato de emergência</span>') + '</div>');
      if (t === 'j') l.push('<div>🩺 ' + (p.med && p.med.em ? 'ficha médica enviada em ' + esc(dataBR(String(p.med.em).slice(0, 10))) : '<span class="mini">ficha médica não enviada</span>') + '</div>');
      if (t === 'c' && a.u && a.u.registro) l.push('<div><span class="mini">Registro:</span> ' + esc(a.u.registro) + '</div>');
      if (t === 'j' && root.V2_CONV && a.id) { var mot = root.V2_CONV.motivos(((dir && dir.conv) || {})[sec] ? dir.conv[sec][a.id] : null) || []; if (mot.length) l.push('<div style="margin-top:4px;padding:4px 6px;border-radius:6px;background:rgba(249,168,37,.25)">💬 Conversar:<br>• ' + mot.map(esc).join('<br>• ') + '</div>'); }
      l.push('<div class="mini" style="margin-top:4px">Clique para ver e editar</div>');
      return '<b>' + esc(nomeTela(p, a.nome)) + '</b>' + l.join('');
    },
    dirEditar: function (t, sec, id, nome, depois) {
      var a = root.V2_PESSOAS._acha(t, sec, id, nome);
      if (t === 'c') return formulario({ sec: 'chefes', id: a.id, nome: a.nome, p: a.p, chefe: true, aoSalvar: depois });
      if (!a.id) { alert('Ainda não há ficha deste jovem. Ela é criada quando a chefia da seção abre o sistema.'); return; }
      formulario({ sec: sec, id: a.id, nome: a.nome, p: a.p, podeNasc: !a.p.nasc, semSocial: true, aoSalvar: depois });
    },
    avisos: avisos, cardAvisos: cardAvisos, tempoDesde: tempoDesde, temSobrenome: temSobrenome, semanaAtual: semanaAtual,
    // para o calendário: datas do ano de um conjunto de pessoas [{nome,nasc,promessa}]
    eventosDoAno: function (pessoas, ano) {
      var out = [];
      pessoas.forEach(function (p) {
        var d = ocorrencia(p.nasc, ano); if (d) out.push({ data: iso(d), tipo: 'aniv', titulo: '🎂 ' + p.nome });
        var pr = ocorrencia(p.promessa, ano); if (pr && anosEntre(p.promessa, ano) > 0) out.push({ data: iso(pr), tipo: 'prom', titulo: '⭐ ' + p.nome + ' (' + anosEntre(p.promessa, ano) + ' a. de promessa)' });
      });
      return out;
    },
    carregar: carregarSecao, dados: function () { return dados; }, url: url, gravar: gravar
  };
})(typeof window !== 'undefined' ? window : globalThis);

window.ehDiretoriaSessao = function () { try { var o = JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; return o.admin === true || o.tropa === 'diretoria' || o.tropa2 === 'diretoria'; } catch (e) { return false; } };

/* ============================================================
   Ficha médica — envio (PDF ou foto), leitura do texto, comparação com a versão anterior e download.
   Texto e dados em /pessoas/<secao>/<id>/med (leve); o arquivo em /fichasMed/<secao>/<id> (regras: chefes da seção + Diretoria + admin).
   O arquivo fica no próprio banco gratuito (sem Storage pago): fotos são reduzidas e PDFs têm limite de tamanho.
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return;
  var LIM_PDF = 2048 * 1024;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function urlArq(sec, id) { return urlComAuthFirebase(root.V2_CONFIG.DB_URL + '/fichasMed/' + sec + (id ? '/' + id : '') + '.json'); }
  function sessao() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function lerComoDataUrl(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(f); }); }
  function carregarScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('Não consegui carregar ' + src)); }; document.head.appendChild(s); }); }

  async function textoDoPdf(arq) {
    if (!root.pdfjsLib) { await carregarScript('Apoio/vendor/pdfjs/pdf.min.js'); root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'Apoio/vendor/pdfjs/pdf.worker.min.js'; }
    var doc = await root.pdfjsLib.getDocument({ data: await arq.arrayBuffer(), disableFontFace: true }).promise, linhas = [], bruto = [];
    for (var n = 1; n <= doc.numPages; n++) {
      var c = await (await doc.getPage(n)).getTextContent(), por = {}; bruto.push(c.items.map(function (i) { return i.str; }).join(' '));
      c.items.forEach(function (i) { if (i.str && i.str.trim()) { var y = Math.round(i.transform[5] / 3); (por[y] = por[y] || []).push({ x: i.transform[4], s: i.str }); } });
      Object.keys(por).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) { linhas.push(por[y].sort(function (a, b) { return a.x - b.x; }).map(function (i) { return i.s; }).join(' ').replace(/\s+/g, ' ').trim()); });
    }
    await doc.destroy();
    var res = new String(linhas.filter(Boolean).join('\n')); res.bruto = bruto.join(' '); return res;
  }
  // foto ou PDF escaneado: leitura de imagem (OCR) carregada só quando preciso
  async function ocr(imgOuUrl, aoProgresso) {
    if (!root.Tesseract) await carregarScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
    var r = await root.Tesseract.recognize(imgOuUrl, 'por', { logger: function (m) { if (aoProgresso && m.status === 'recognizing text') aoProgresso(Math.round(m.progress * 100)); } });
    return (r.data.text || '').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n');
  }
  async function reduzirImagem(arq) {
    var url = await lerComoDataUrl(arq);
    return new Promise(function (ok, no) {
      var im = new Image(); im.onload = function () {
        var m = 1600, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72));
      }; im.onerror = function () { no(new Error('Imagem inválida.')); }; im.src = url;
    });
  }
  // lê o arquivo: devolve { texto, dataUrl, tipo, nomeArq }
  async function lerFicha(arq, aoStatus) {
    var st = aoStatus || function () {}, ehPdf = /pdf/i.test(arq.type) || /\.pdf$/i.test(arq.name);
    if (ehPdf) {
      if (arq.size > LIM_PDF) throw new Error('PDF grande demais (' + Math.round(arq.size / 1024) + ' KB). O limite é ' + Math.round(LIM_PDF / 1024) + ' KB: salve o PDF em qualidade menor ou envie uma foto.');
      st('Lendo o PDF…');
      var texto = '', bruto = ''; try { var rr = await textoDoPdf(arq); texto = String(rr); bruto = rr.bruto || ''; } catch (e) { texto = ''; }
      if (texto.replace(/\s/g, '').length < 40) { st('PDF sem texto (escaneado): o arquivo será guardado sem leitura do texto. Para ler o texto, envie uma foto da ficha.'); texto = ''; }
      return { texto: texto, bruto: bruto, dataUrl: await lerComoDataUrl(arq), tipo: 'application/pdf', nomeArq: arq.name, semTexto: !texto };
    }
    st('Reduzindo a imagem…'); var du = await reduzirImagem(arq), texto2 = '';
    try { st('Lendo o texto da imagem (pode levar um minuto)…'); texto2 = await ocr(du, function (p) { st('Lendo o texto da imagem… ' + p + '%'); }); } catch (e) { texto2 = ''; }
    return { texto: texto2, dataUrl: du, tipo: 'image/jpeg', nomeArq: arq.name, semTexto: !texto2 };
  }
  function campos(texto) {
    var out = [], visto = {}; String(texto || '').split('\n').forEach(function (l) { var m = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ \/()]{2,40}?)\s*[:\-–]\s*(\S.*)$/.exec(l); if (m && !visto[m[1]]) { visto[m[1]] = 1; out.push([m[1].trim(), m[2].trim()]); } });
    return out;
  }
  // diferenças linha a linha entre a ficha anterior e a nova
  function comparar(antes, depois) {
    var A = String(antes || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean), B = String(depois || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var sa = {}, sb = {}; A.forEach(function (l) { sa[norm(l)] = l; }); B.forEach(function (l) { sb[norm(l)] = l; });
    return { removidas: A.filter(function (l) { return !sb[norm(l)]; }), novas: B.filter(function (l) { return !sa[norm(l)]; }) };
  }
  async function gravarFicha(sec, id, nome, f) {
    var s = sessao(), agora = new Date().toISOString();
    var r1 = f.dataUrl ? await fetch(urlArq(sec, id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl: f.dataUrl, tipo: f.tipo, nomeArq: f.nomeArq, em: agora }) }) : null;
    if (r1 && !r1.ok) throw new Error(r1.status === 401 || r1.status === 403 ? 'Sem permissão para gravar a ficha médica. Peça ao admin para atualizar as regras do banco.' : 'Falha ao gravar o arquivo (' + r1.status + ').');
    var med = { texto: f.texto || '', nomeArq: f.nomeArq, tipo: f.tipo, em: agora, por: String(s.registro || ''), nomePor: s.nome || '', semTexto: !!f.semTexto, manual: !f.dataUrl };
    await root.V2_PESSOAS.gravar(sec, id, { med: med });
    return med;
  }
  async function baixar(sec, id, nomeBase) {
    var r = await fetch(urlArq(sec, id)); var d = await r.json();
    if (!d || !d.dataUrl) { alert('Arquivo não encontrado.'); return; }
    var a = document.createElement('a'); a.href = d.dataUrl; a.download = d.nomeArq || (nomeBase + (d.tipo === 'application/pdf' ? '.pdf' : '.jpg')); document.body.appendChild(a); a.click(); a.remove();
  }
  function htmlDiff(df) {
    if (!df.novas.length && !df.removidas.length) return '<div class="mini">Nenhuma diferença no texto.</div>';
    return df.novas.map(function (l) { return '<div style="color:#1b6e3a">+ ' + esc(l) + '</div>'; }).join('') + df.removidas.map(function (l) { return '<div style="color:#b3261e;text-decoration:line-through">− ' + esc(l) + '</div>'; }).join('');
  }

  // ---- ficha preenchida à mão ----
  // ---- modelo da ficha médica (segue a Ficha Médica do Paxtu) ----
  // t: txt | area | sel | chk (marcado = "Sim") | chktxt (marcado + detalhe). px = rótulo no PDF do Paxtu, quando é diferente.
  var MED_SECOES = [
    { s: 'Informações básicas', h: 'INFORMAÇÕES BÁSICAS', c: [
      { k: 'Sexo', t: 'sel', o: ['Masculino', 'Feminino'] }, { k: 'Altura', t: 'txt', ph: 'ex.: 1.40 m' }, { k: 'Peso', t: 'txt', ph: 'ex.: 40 kg' },
      { k: 'Tipo sanguíneo', t: 'sel', o: ['A', 'B', 'AB', 'O'] }, { k: 'Fator RH', t: 'sel', o: ['+', '-'] }] },
    { s: 'Emergências médicas', h: 'EMERGÊNCIAS MÉDICAS', c: [
      { k: 'Em emergência, aguardar pais/responsáveis', t: 'chk', px: 'Aguardar Pais/Responsáveis' }, { k: 'Em emergência, aceita decisões médicas', t: 'chk', px: 'Aceita decisões médicas' },
      { k: 'Avisar em emergência (pais)', t: 'chktxt', px: 'Pais(?:\\s*[–-]\\s*Tel)?', ph: 'telefone' }, { k: 'Avisar em emergência (outro)', t: 'chktxt', px: 'Outro(?:\\s*[–-]\\s*Tel)?', ph: 'nome e telefone' }] },
    { s: 'Plano de saúde', h: 'PLANO DE SAÚDE', c: [
      { k: 'Plano de saúde', t: 'txt' }, { k: 'Número do documento', t: 'txt' }, { k: 'Médico de preferência', t: 'txt' }, { k: 'Telefone do médico', t: 'txt' }] },
    { s: 'Informações gerais', h: 'INFORMAÇÕES GERAIS', c: [
      { k: 'Impedimento físico', t: 'chktxt', px: 'Impedimento Físico' }, { k: 'Restrição alimentar', t: 'chktxt', px: 'Restrição Alimentar' },
      { k: 'Sabe nadar', t: 'chk', px: 'Sabe nadar' }, { k: 'Sonâmbulo', t: 'chk', px: 'Sonâmbulo' }, { k: 'Vacinação em dia', t: 'txt', ph: 'sim / não' }] },
    { s: 'Alergias', h: 'ALERGIAS', c: [
      { k: 'Alergia a picada de inseto', t: 'chktxt', px: 'Picada de inseto', ph: 'intensidade' }, { k: 'Alergia a medicamento', t: 'chktxt', px: 'Medicamento', ph: 'qual' },
      { k: 'Alergia a plantas', t: 'chktxt', px: 'Plantas' }, { k: 'Alergia a alimentos', t: 'chktxt', px: 'Alimentos', ph: 'qual e intensidade' },
      { k: 'Alergia a ácaros', t: 'chktxt', px: 'Ácaros' }, { k: 'Alergia a fungos', t: 'chktxt', px: 'Fungos' }, { k: 'Outra alergia', t: 'chktxt', px: 'Outro' }] },
    { s: 'Equipamentos de auxílio', h: 'EQUIPAMENTOS DE AUXÍLIO', c: [
      { k: 'Usa óculos', t: 'chk', px: 'Óculos' }, { k: 'Usa lentes de contato', t: 'chk', px: 'Lentes de Contato' }, { k: 'Usa aparelho dentário', t: 'chk', px: 'Aparelho Dentário' }, { k: 'Usa sonda', t: 'chk', px: 'Sonda' },
      { k: 'Usa marca-passo', t: 'chk', px: 'Marca-passo' }, { k: 'Usa aparelho de audição', t: 'chk', px: 'Aparelho de Audição' }, { k: 'Usa bomba de insulina', t: 'chk', px: 'Bomba de Insulina' }, { k: 'Outros equipamentos', t: 'chktxt', px: 'Outros' }] },
    { s: 'Saúde física', h: 'SAÚDE FÍSICA', c: [
      { k: 'Asma ou bronquite', t: 'chk', px: 'Asma ou Bronquite' }, { k: 'Rinite ou sinusite', t: 'chk', px: 'Rinite ou Sinusite' }, { k: 'Hipertensão', t: 'chk', px: 'Hipertensão' }, { k: 'Diabetes', t: 'chk', px: 'Diabetes' },
      { k: 'Convulsões ou epilepsia', t: 'chk', px: 'Convulsões ou Epilepsia' }, { k: 'Problemas dermatológicos', t: 'chk', px: 'Problemas Dermatológicos' }, { k: 'Problemas cardíacos', t: 'chk', px: 'Problemas Cardíacos' },
      { k: 'Problemas reumatológicos', t: 'chk', px: 'Problemas Reumatológicos' }, { k: 'Problemas hematológicos', t: 'chk', px: 'Problemas Hematológicos' }, { k: 'Outros problemas de saúde', t: 'chktxt', px: 'Outros Problemas' }] },
    { s: 'Deficiências', h: 'DEFICIÊNCIAS', c: [
      { k: 'Deficiência física', t: 'chktxt', px: 'Física' }, { k: 'Deficiência visual', t: 'chktxt', px: 'Visual' }, { k: 'Deficiência auditiva', t: 'chktxt', px: 'Auditiva' },
      { k: 'Deficiência intelectual', t: 'chktxt', px: 'Intelectual' }, { k: 'Autismo', t: 'chktxt', px: 'Autismo\\*?' }] },
    { s: 'Medicamentos', h: 'MEDICAMENTOS', meds: true, c: [] },
    { s: 'Saúde mental', h: 'SAÚDE MENTAL', c: [
      { k: 'Apresenta algum transtorno', t: 'chktxt', px: 'Apresenta algum transtorno' }, { k: 'Usa medicação para o transtorno', t: 'chktxt', px: 'Faz uso de medicação para este transtorno' },
      { k: 'Acompanhamento com psicólogo', t: 'chktxt', px: 'Acompanhamento com psicólogo' }, { k: 'Acompanhamento com médico', t: 'chktxt', px: 'Acompanhamento com médico' }, { k: 'Acompanhamento com outro profissional', t: 'chktxt', px: 'Acompanhamento com outro profissional' }] },
    { s: 'Dados comportamentais', h: 'DADOS COMPORTAMENTAIS', c: [
      { k: 'Crises de explosão (agride a si mesmo)', t: 'chktxt', px: 'Crises de explosão em que agrida a si mesmo' }, { k: 'Crises de explosão (agride os outros)', t: 'chktxt', px: 'Crises de explosão em que agrida os outros' },
      { k: 'Agitação psicomotora', t: 'chktxt', px: 'Agitação psicomotora que atrapalhe a concentração' }, { k: 'Dificuldade de obedecer instruções verbais', t: 'chktxt', px: 'Dificuldade de obedecer instruções verbais' },
      { k: 'Tendência a fugas', t: 'chktxt', px: 'Tendência a fugas' }, { k: 'Comportamento autodestrutivo', t: 'chktxt', px: 'Comportamento auto-destrutivo' }, { k: 'Crises de ansiedade ou pânico', t: 'chktxt', px: 'Crises de ansiedade ou pânico' },
      { k: 'Dificuldade de comunicação', t: 'chktxt', px: 'Dificuldade de comunicação com outras pessoas' }, { k: 'Dificuldades alimentares', t: 'chktxt', px: 'Dificuldades alimentares' }, { k: 'Dificuldades de sono', t: 'chktxt', px: 'Dificuldades de sono' }] },
    { s: 'Observações', h: 'OBSERVAÇÕES', c: [{ k: 'Observações', t: 'area' }, { k: 'Ficha do Paxtu atualizada em', t: 'txt', ph: 'dd/mm/aaaa' }] }
  ];
  var MED_LEGADO = { 'Alergias': 'Outra alergia', 'Medicamentos de uso contínuo': 'Medicamento 1', 'Condições de saúde e cuidados': 'Outros problemas de saúde', 'Restrições alimentares': 'Restrição alimentar',
    'Plano de saúde / carteirinha': 'Plano de saúde', 'Médico ou hospital de referência': 'Médico de preferência', 'Vacinação em dia (sim/não)': 'Vacinação em dia' };
  var MED_TIPO = {}; MED_SECOES.forEach(function (s) { s.c.forEach(function (c) { MED_TIPO[c.k] = c; }); });
  function medChaves(v) { var m = Object.keys(v).filter(function (k) { return /^Medicamento \d+$/.test(k) && v[k]; }); m.sort(function (a, b) { return +a.slice(12) - +b.slice(12); }); return m; }
  function medParaCampos(texto) {
    var v = {}, resto = [];
    String(texto || '').split('\n').forEach(function (l) {
      l = l.trim(); if (!l) return;
      var i = l.indexOf(':'), k = i > 0 ? l.slice(0, i).trim() : '', val = i > 0 ? l.slice(i + 1).trim() : '';
      if (MED_LEGADO[k]) { var nk = MED_LEGADO[k]; if (nk === 'Medicamento 1') { var n = 1; while (v['Medicamento ' + n]) n++; nk = 'Medicamento ' + n; } k = nk; }
      if (k && (MED_TIPO[k] || /^Medicamento \d+$/.test(k))) { v[k] = v[k] ? v[k] + '; ' + val : val; } else resto.push(l);
    });
    if (resto.length) v['Observações'] = ((v['Observações'] ? v['Observações'] + '; ' : '') + resto.join('; ')).slice(0, 1500);
    return v;
  }
  function camposParaMed(v) {
    var out = [];
    MED_SECOES.forEach(function (s) {
      if (s.meds) { medChaves(v).forEach(function (k) { out.push(k + ': ' + String(v[k]).replace(/\s*\n\s*/g, '; ').trim()); }); return; }
      s.c.forEach(function (c) { var x = v[c.k]; if (x != null && String(x).trim()) out.push(c.k + ': ' + String(x).replace(/\s*\n\s*/g, '; ').trim()); });
    });
    return out.join('\n');
  }
  // desenha o formulário completo dentro de host e devolve { ler() } com os valores digitados
  function montarForm(host, v) {
    var h = '';
    MED_SECOES.forEach(function (s, si) {
      h += '<div class="v2p-sec" style="margin-top:14px">' + esc(s.s) + '</div>';
      if (s.meds) { h += '<div data-meds="1"></div><button type="button" class="v2p-bt" data-medadd="1" style="margin-top:6px">➕ Medicamento</button>'; return; }
      s.c.forEach(function (c, ci) {
        var id = si + '_' + ci, val = v[c.k] || '';
        if (c.t === 'chk') h += '<label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:14px;text-transform:none;font-weight:600"><input type="checkbox" style="width:auto;flex:none;margin:0;display:inline-block" data-mk="' + id + '"' + (val ? ' checked' : '') + '> ' + esc(c.k) + '</label>';
        else if (c.t === 'chktxt') { var txt = val && !/^sim$/i.test(val) ? val : ''; h += '<div class="v2p-mf"><label style="display:flex;gap:8px;align-items:center;text-transform:none;font-weight:600;font-size:14px"><input type="checkbox" style="width:auto;flex:none;margin:0;display:inline-block" data-mk="' + id + '" data-ck="1"' + (val ? ' checked' : '') + '> ' + esc(c.k) + '</label><input data-mt="' + id + '" placeholder="' + esc(c.ph || 'detalhes') + '" value="' + esc(txt) + '" autocomplete="off"></div>'; }
        else if (c.t === 'sel') h += '<div class="v2p-mf"><label>' + esc(c.k) + '</label><select data-mk="' + id + '" style="width:100%;padding:9px;border-radius:8px"><option value="">—</option>' + c.o.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
        else if (c.t === 'area') h += '<div class="v2p-mf"><label>' + esc(c.k) + '</label><textarea data-mk="' + id + '" rows="3">' + esc(val) + '</textarea></div>';
        else h += '<div class="v2p-mf"><label>' + esc(c.k) + '</label><input data-mk="' + id + '" value="' + esc(val) + '" placeholder="' + esc(c.ph || '') + '" autocomplete="off"></div>';
      });
    });
    host.innerHTML = h;
    var meds = host.querySelector('[data-meds]');
    function linhaMed(txt) {
      var p = String(txt || '').split('|').map(function (x) { return x.trim(); }), d = document.createElement('div');
      d.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0;padding:8px;border:1px solid rgba(128,128,128,.3);border-radius:8px';
      d.innerHTML = '<input data-mn="1" placeholder="Nome do medicamento" value="' + esc(p[0] || '') + '" style="flex:2;min-width:140px"><label style="display:flex;gap:4px;align-items:center;text-transform:none;font-weight:600;font-size:13px"><input type="checkbox" data-mc2="1"' + (/cont[ií]nuo|sim/i.test(p[1] || '') ? ' checked' : '') + '> uso contínuo</label><input data-mi="1" placeholder="Informações (dose, horário)" value="' + esc(p.slice(2).join(' | ')) + '" style="flex:3;min-width:140px"><button type="button" class="v2p-bt" data-medrm="1" aria-label="Remover">✕</button>';
      d.querySelector('[data-medrm]').onclick = function () { d.remove(); };
      meds.appendChild(d);
    }
    medChaves(v).forEach(function (k) { linhaMed(v[k]); });
    host.querySelector('[data-medadd]').onclick = function () { linhaMed(''); };
    return {
      ler: function () {
        var o = {};
        MED_SECOES.forEach(function (s, si) {
          s.c.forEach(function (c, ci) {
            var id = si + '_' + ci, el = host.querySelector('[data-mk="' + id + '"]');
            if (!el) return;
            if (c.t === 'chk') { if (el.checked) o[c.k] = 'Sim'; }
            else if (c.t === 'chktxt') { var t = (host.querySelector('[data-mt="' + id + '"]').value || '').trim(); if (el.checked || t) o[c.k] = t || 'Sim'; }
            else { var x = String(el.value || '').trim(); if (x) o[c.k] = x; }
          });
        });
        var n = 0; meds.querySelectorAll(':scope > div').forEach(function (d) {
          var nome = d.querySelector('[data-mn]').value.trim(), info = d.querySelector('[data-mi]').value.trim(); if (!nome && !info) return;
          o['Medicamento ' + (++n)] = [nome, d.querySelector('[data-mc2]').checked ? 'contínuo' : 'eventual', info].join(' | ').replace(/( \| )+$/, '');
        });
        return o;
      }
    };
  }
  // leitura (só ver): apenas o que está preenchido, por seção
  var ICONE_SEC = { 'Informações básicas': '🧍', 'Emergências médicas': '🚨', 'Informações gerais': 'ℹ️', 'Plano de saúde': '💳', 'Alergias': '🤧', 'Equipamentos de auxílio': '🦽', 'Saúde física': '🫀', 'Deficiências': '♿', 'Medicamentos': '💊', 'Saúde mental': '🧠', 'Dados comportamentais': '🧩', 'Observações': '📝' };
  var SEC_ALERTA = { 'Alergias': 1, 'Emergências médicas': 1, 'Saúde física': 1, 'Deficiências': 1, 'Medicamentos': 1 };
  function estiloLeitura() {
    if (document.getElementById('v2fCss')) return;
    var st = document.createElement('style'); st.id = 'v2fCss';
    st.textContent = '.v2f-sec{border:1px solid var(--border,rgba(128,128,128,.35));border-radius:12px;margin:0 0 12px;overflow:hidden;background:rgba(128,128,128,.06)}'
      + '.v2f-sh{display:flex;align-items:center;gap:8px;padding:9px 12px;font-weight:800;font-size:13.5px;background:rgba(128,128,128,.14)}.v2f-sec.al .v2f-sh{background:rgba(255,160,0,.2)}'
      + '.v2f-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;padding:10px}.v2f-c{border:1px solid var(--border,rgba(128,128,128,.35));border-radius:8px;padding:7px 10px;background:var(--card,rgba(128,128,128,.08));min-width:0}'
      + '.v2f-c.l{grid-column:1/-1}.v2f-k{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.3px;opacity:.65;line-height:1.25}.v2f-v{font-size:14.5px;font-weight:600;margin-top:3px;word-break:break-word;line-height:1.35}'
      + '.v2f-ok{display:inline-block;padding:1px 9px;border-radius:20px;background:rgba(46,160,90,.22);color:#2e9f5a;font-weight:800;font-size:13px}'
      + '.v2f-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;margin-bottom:10px;padding:9px 12px;border-radius:10px;background:rgba(128,128,128,.12)}';
    document.head.appendChild(st);
  }
  function htmlLeitura(v) {
    estiloLeitura();
    var h = '';
    MED_SECOES.forEach(function (s) {
      var l = s.meds ? medChaves(v).map(function (k) { return [k, String(v[k]).replace(/ \| /g, ' · ')]; }) : s.c.filter(function (c) { return v[c.k]; }).map(function (c) { return [c.k, v[c.k]]; });
      if (!l.length) return;
      h += '<div class="v2f-sec' + (SEC_ALERTA[s.s] ? ' al' : '') + '"><div class="v2f-sh"><span>' + (ICONE_SEC[s.s] || '📋') + '</span>' + esc(s.s) + '</div><div class="v2f-g">'
        + l.map(function (x) {
          var sim = /^sim$/i.test(String(x[1]).trim());
          return '<div class="v2f-c' + (!sim && String(x[1]).length > 36 ? ' l' : '') + '"><div class="v2f-k">' + esc(x[0]) + '</div><div class="v2f-v">' + (sim ? '<span class="v2f-ok">✓ Sim</span>' : esc(x[1])) + '</div></div>';
        }).join('') + '</div></div>';
    });
    return h;
  }
  function formularioMao(host, texto, aoSalvar, aoCancelar) {
    var v = medParaCampos(texto);
    host.innerHTML = '<div class="v2p-aviso"><b>Ficha médica</b><div class="mini">Confira e corrija os campos. Ao efetivar, esta passa a ser a ficha atual; você vê as diferenças antes.</div></div><div id="v2mFormMao"></div>'
      + '<div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="v2p-bt" id="v2mCancMao">Cancelar</button><button type="button" class="v2p-bt p" id="v2mOkMao">Revisar</button></div>';
    var f = montarForm($('v2mFormMao'), v);
    $('v2mCancMao').onclick = aoCancelar;
    $('v2mOkMao').onclick = function () { aoSalvar(camposParaMed(f.ler())); };
  }
  // ---- leitura automática: do texto da ficha (PDF/foto) para os campos ----
  function limparValor(v) { return String(v || '').replace(/\s+/g, ' ').replace(/^[\s:;\-–_.]+|[\s_]+$/g, '').trim(); }
  var HEADS = MED_SECOES.map(function (s) { return s.h; });
  // Ficha Médica gerada pelo Paxtu: caixas "(X)" marcadas e valores ao lado
  function ehPaxtu(T) { return /PAXTU|Ficha M[eé]dica/i.test(T) && /\(\s*[Xx ]?\s*\)\s*[A-Za-zÀ-ÿ]/.test(T) && /INFORMA[ÇC][OÕ]ES B[AÁ]SICAS|ALERGIAS|SA[UÚ]DE F[IÍ]SICA/.test(T); }
  function extrairPaxtu(bruto) {
    var T = String(bruto || '').replace(/P[aá]gina \d+ de \d+\s*-?[^()]*?(?=\s{2,}|\n|$)/g, ' ').replace(/P[aá]gina \d+ de \d+\s*-?/g, ' ').replace(/\*\s*Equiparado[^]*?de \d{4}/i, ' ').replace(/\s+/g, ' ');
    var v = {}, pos = [];
    HEADS.forEach(function (h) { var i = T.indexOf(h); if (i >= 0) pos.push({ h: h, i: i }); });
    pos.sort(function (a, b) { return a.i - b.i; });
    var seg = {}; pos.forEach(function (p, k) { seg[p.h] = T.slice(p.i + p.h.length, k + 1 < pos.length ? pos[k + 1].i : T.length); });
    function g(rx) { var r = rx.exec(T); return r ? limparValor(r[1]) : ''; }
    var x;
    if ((x = g(/Sexo:\s*(Masculino|Feminino)/i))) v['Sexo'] = x.charAt(0).toUpperCase() + x.slice(1).toLowerCase();
    if ((x = g(/Altura:\s*([\d.,]+\s*m)\b/i))) v['Altura'] = x;
    if ((x = g(/Peso:\s*([\d.,]+\s*kg)/i))) v['Peso'] = x;
    if ((x = g(/Tipo Sangu[ií]neo:\s*(AB|A|B|O)\b/i))) v['Tipo sanguíneo'] = x.toUpperCase();
    if ((x = /Fator RH:\s*([+\-−–])/i.exec(T))) v['Fator RH'] = x[1] === '+' ? '+' : '-';
    var FIM = '(?=\\(\\s*[Xx]?\\s*\\)\\s*[A-Za-zÀ-ÿ]|$)';
    MED_SECOES.forEach(function (s) {
      var S = seg[s.h]; if (S == null || s.meds) return;
      s.c.forEach(function (c) {
        if (!c.px || (c.t !== 'chk' && c.t !== 'chktxt')) return;
        var m = new RegExp('\\(\\s*([Xx]?)\\s*\\)\\s*' + c.px.replace(/ /g, '\\s+') + '\\s*:?\\s*(.*?)' + FIM, 'i').exec(S);
        if (!m) return;
        var val = limparValor(m[2].replace(/^(?:[–-]\s*)?Tel:?\s*/i, ''));
        // caixa marcada = sim; caixa vazia mas com texto escrito ao lado (ex.: "Acompanhamento com psicólogo: TCC") também vale
        if (c.t === 'chk') { if (m[1]) v[c.k] = 'Sim'; } else if (m[1]) v[c.k] = val || 'Sim'; else if (val) v[c.k] = val;
      });
    });
    // tabelas e campos livres
    var pl = limparValor((seg['PLANO DE SAÚDE'] || '').replace(/PLANO DE SA[UÚ]DE|N[UÚ]MERO DO DOCUMENTO|M[EÉ]DICO DE PREFER[EÊ]NCIA|TELEFONE/g, ' '));
    if (pl && !/^n[aã]o informado$/i.test(pl)) {
      // linha da tabela: plano, número do documento, médico de preferência, telefone ("---" = em branco)
      var mp = /^(.*?)\s+(\d[\d.\-\/]{4,}\d|---)\s*(.*)$/.exec(pl);
      if (mp) {
        var rest = limparValor(mp[3].replace(/(^|\s)-{3,}(?=\s|$)/g, ' ')), tel = '', mt = /(\(?\d{2}\)?\s?\d{4,5}-?\d{4})\s*$/.exec(rest);
        if (mt) { tel = mt[1]; rest = limparValor(rest.slice(0, mt.index)); }
        var nome = limparValor(mp[1]); if (nome) v['Plano de saúde'] = nome; if (mp[2] !== '---') v['Número do documento'] = mp[2];
        if (rest) v['Médico de preferência'] = rest; if (tel) v['Telefone do médico'] = tel;
      } else v['Plano de saúde'] = limparValor(pl.replace(/-{3,}/g, ' '));
    }
    var md = limparValor((seg['MEDICAMENTOS'] || '').replace(/NOME DO MEDICAMENTO|USO CONT[IÍ]NUO|INFORMA[ÇC][OÕ]ES|-{3,}/g, ''));
    if (md) v['Medicamento 1'] = md;
    var ob = (seg['OBSERVAÇÕES'] || ''), at = /Atualizado em:\s*(\d{2}\/\d{2}\/\d{4})/i.exec(ob);
    if (at) v['Ficha do Paxtu atualizada em'] = at[1];
    ob = limparValor(ob.replace(/Atualizado em:\s*[\d\/]*/i, '').replace(/Assinatura do Respons[aá]vel:?/i, '').replace(/_{3,}/g, '').replace(/Escoteiros do Brasil.*$/i, ''));
    if (ob) v['Observações'] = ob;
    return v;
  }
  // ficha em outro formato (foto, PDF de outro modelo): procura os rótulos mais comuns
  var SINON = [
    ['Tipo sanguíneo', /tipo\s*sangu[ií]neo|grupo\s*sangu[ií]neo|fator\s*rh|sangue/i],
    ['Outra alergia', /alergi/i],
    ['Medicamento 1', /medicament|rem[eé]dios?|medica[cç][aã]o|uso\s*cont[ií]nuo/i],
    ['Restrição alimentar', /restri[cç][aã]o\s*alimentar|restri[cç][oõ]es\s*alimentares|intoler[aâ]ncia|dieta/i],
    ['Plano de saúde', /plano\s*de\s*sa[uú]de|conv[eê]nio|carteirinha|cart[aã]o\s*(do\s*)?sus|n[º°o.]?\s*do\s*cart[aã]o/i],
    ['Médico de preferência', /m[eé]dico|hospital|pediatra|cl[ií]nica|pronto[\s-]*socorro/i],
    ['Vacinação em dia', /vacin|caderneta/i],
    ['Outros problemas de saúde', /condi[cç][aã]o|condi[cç][oõ]es|doen[cç]a|problemas?\s*de\s*sa[uú]de|cirurgia|tratamento|cuidados|restri[cç][aã]o\s*(f[ií]sica|m[eé]dica)/i]
  ];
  function rotuloDe(txt) { var t = String(txt || '').trim(); if (!t || t.length > 70) return -1; for (var i = 0; i < SINON.length; i++) if (SINON[i][1].test(t)) return i; return -1; }
  function extrairGenerico(texto) {
    var out = {}, linhas = String(texto || '').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean), ult = -1;
    function por(i, val) {
      val = limparValor(val); if (!val || /^(_+|\.+)$/.test(val)) return; var n = SINON[i][0];
      if (n === 'Tipo sanguíneo') { var m = /\b(AB|A|B|O)\s*([+\-−])?/.exec(val.toUpperCase()); if (m) { out['Tipo sanguíneo'] = m[1]; if (m[2]) out['Fator RH'] = m[2] === '+' ? '+' : '-'; } return; }
      if (n === 'Alergia' || n === 'Outra alergia') { out['Outra alergia'] = out['Outra alergia'] ? out['Outra alergia'] + '; ' + val : val; return; }
      out[n] = out[n] ? (out[n].indexOf(val) >= 0 ? out[n] : out[n] + '; ' + val) : val;
    }
    linhas.forEach(function (l) {
      var re = /([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ \/().º°]{2,60}?)\s*:/g, m, ini = [];
      while ((m = re.exec(l))) { if (rotuloDe(m[1]) >= 0) ini.push({ i: rotuloDe(m[1]), a: m.index, b: re.lastIndex }); }
      if (ini.length) { ini.forEach(function (x, k) { por(x.i, l.slice(x.b, k + 1 < ini.length ? ini[k + 1].a : l.length)); }); ult = ini[ini.length - 1].i; return; }
      var r = rotuloDe(l.replace(/[:\-–]\s*$/, ''));
      if (r >= 0 && l.length < 70) { ult = r; return; }
      if (ult >= 0 && !/^[A-ZÀ-Ý0-9 \/().-]{6,}$/.test(l)) por(ult, l); else ult = -1;
    });
    return out;
  }
  // devolve { campo: valor }. "bruto" = texto na ordem do arquivo (melhor para o Paxtu)
  function extrairCampos(texto, bruto) {
    var base = bruto || texto;
    if (ehPaxtu(base)) return extrairPaxtu(base);
    return extrairGenerico(texto);
  }
  function medParaTextoBruto(texto) { return camposParaMed(medParaCampos(String(texto || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join('\n'))); }
  function acharJovem(jovens, alvo) {
    var A = norm(alvo), melhor = null, pts = 0, empate = false;
    jovens.forEach(function (j) {
      var tk = norm(j.nome).split(' ').filter(function (x) { return x.length > 2; }); if (!tk.length) return;
      var c = tk.filter(function (x) { return A.indexOf(x) >= 0; }).length, sc = c / tk.length;
      if (tk.length >= 2 && sc >= 0.67 || tk.length === 1 && sc === 1) { if (sc > pts) { pts = sc; melhor = j; empate = false; } else if (sc === pts) empate = true; }
    });
    return melhor && !empate ? { j: melhor, certo: pts === 1 } : { j: null, certo: false, cand: melhor };
  }
  // importação geral: vários arquivos de uma vez, cada um ligado a um jovem da seção; os campos já vêm preenchidos para conferir
  async function importarGeral(sec, jovens, nomeSecao, aoFim) {
    var ov = document.createElement('div'); ov.className = 'v2p-ov';
    ov.innerHTML = '<div class="v2p-box" style="display:flex;flex-direction:column;max-height:90vh;padding:0;overflow:hidden">'
      + '<div style="padding:14px 16px 6px;font-size:16px;font-weight:800">📥 Importar fichas médicas — ' + esc(nomeSecao) + '</div>'
      + '<div id="v2iCorpo" style="padding:4px 16px;overflow:auto;flex:1"><div class="mini">Escolha as fichas (PDF ou foto), uma por jovem. O sistema lê o texto, tenta achar o jovem pelo nome e preencher os campos. <b>Você confere tudo antes de gravar.</b> Fichas escaneadas ou fotos dependem de leitura de imagem e erram mais.</div>'
      + '<label class="paxtu-envio" style="display:block;margin-top:10px"><input type="file" id="v2iArq" accept="application/pdf,image/*" multiple><div><strong>Escolher fichas</strong></div></label><div id="v2iLista"></div></div>'
      + '<div class="v2p-pe" style="padding:10px 16px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:8px;background:inherit"><button type="button" class="v2p-bt" id="v2iFecha">Fechar</button><button type="button" class="v2p-bt p" id="v2iTodas" style="display:none">Gravar todas conferidas</button></div></div>';
    document.body.appendChild(ov);
    var itens = [], dadosSec = {};
    $('v2iFecha').onclick = function () { ov.remove(); if (aoFim) aoFim(); };
    var ordenados = jovens.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
    function opcoes(sel) { return '<option value="">— escolher o jovem —</option>' + ordenados.map(function (j) { return '<option value="' + esc(j.id) + '"' + (sel === j.id ? ' selected' : '') + '>' + esc(j.nome) + '</option>'; }).join(''); }
    function pintar() {
      var algum = false;
      itens.forEach(function (it) { if (it.get) { try { it.v = it.get(); } catch (e) {} } });
      $('v2iLista').innerHTML = itens.map(function (it, k) {
        if (it.feito) return '<div class="v2p-aviso">✓ <b>' + esc(it.jovemNome) + '</b>: ficha gravada.</div>';
        if (it.erro) return '<div class="v2p-aviso" style="border-color:#b3261e">' + esc(it.nome) + ': ' + esc(it.erro) + '</div>';
        if (it.jovemId) algum = true;
        var h = '<div class="v2p-aviso" data-k="' + k + '"><div class="mini">' + esc(it.nome) + (it.f.semTexto ? ' · <b>sem texto legível</b>: arquivo será guardado, preencha os campos à mão se quiser' : ' · ' + it.n + ' campo(s) preenchido(s) automaticamente') + '</div>'
          + '<select data-sel="' + k + '" style="width:100%;margin:6px 0;padding:8px;border-radius:8px">' + opcoes(it.jovemId) + '</select>'
          + (it.jovemId && !it.certo ? '<div class="mini" style="color:#b3261e">Associação por semelhança de nome: confirme se é este jovem.</div>' : '')
          + (it.jovemId && it.anterior ? '<div class="mini" style="color:#b3261e">Este jovem já tem ficha: gravar substitui a anterior.</div>' : '');
        h += '<div data-form="' + k + '"></div>';
        if (it.f.texto) h += '<details style="margin-top:6px"><summary class="mini">Ver texto lido do arquivo</summary><pre style="white-space:pre-wrap;font-size:11px;max-height:160px;overflow:auto">' + esc(it.f.texto) + '</pre></details>';
        return h + '<button type="button" class="v2p-bt p" data-gr="' + k + '" style="margin-top:8px"' + (it.jovemId ? '' : ' disabled') + '>Gravar esta ficha</button></div>';
      }).join('');
      $('v2iTodas').style.display = algum ? '' : 'none';
      $('v2iLista').querySelectorAll('select[data-sel]').forEach(function (el) { el.onchange = function () { var it = itens[+el.getAttribute('data-sel')]; it.jovemId = el.value; it.certo = true; var j = ordenados.filter(function (x) { return x.id === el.value; })[0]; it.jovemNome = j ? j.nome : ''; it.anterior = !!(el.value && dadosSec[el.value] && dadosSec[el.value].med); pintar(); }; });
      itens.forEach(function (it, k) { var hd = $('v2iLista').querySelector('[data-form="' + k + '"]'); if (hd) it.get = montarForm(hd, it.v).ler; });
      $('v2iLista').querySelectorAll('[data-gr]').forEach(function (el) { el.onclick = function () { gravar(+el.getAttribute('data-gr')); }; });
    }
    async function gravar(k) {
      var it = itens[k]; if (!it.jovemId) return;
      if (it.get) { try { it.v = it.get(); } catch (e) {} }
      try { await gravarFicha(sec, it.jovemId, it.jovemNome, { texto: camposParaMed(it.v), dataUrl: it.f.dataUrl, tipo: it.f.tipo, nomeArq: it.f.nomeArq, semTexto: false }); it.feito = true; } catch (e) { it.erro = e.message; }
      pintar();
    }
    $('v2iTodas').onclick = async function () { for (var k = 0; k < itens.length; k++) if (!itens[k].feito && !itens[k].erro && itens[k].jovemId) await gravar(k); };
    $('v2iArq').onchange = async function () {
      var arqs = Array.prototype.slice.call(this.files || []); if (!arqs.length) return;
      try { dadosSec = await root.V2_PESSOAS.carregar(sec) || {}; } catch (e) { dadosSec = {}; }
      for (var i = 0; i < arqs.length; i++) {
        var a = arqs[i], it = { nome: a.name, v: {}, n: 0 };
        $('v2iLista').innerHTML = '<div class="mini">Lendo ' + esc(a.name) + ' (' + (i + 1) + ' de ' + arqs.length + ')…</div>' + $('v2iLista').innerHTML;
        try {
          it.f = await lerFicha(a, function (st) { var l = $('v2iLista'); if (l && l.firstChild) l.firstChild.textContent = a.name + ': ' + st; });
          it.v = extrairCampos(it.f.texto, it.f.bruto); it.n = Object.keys(it.v).length;
          if (!it.n && it.f.texto) { it.v = medParaCampos(it.f.texto); }
          var ach = acharJovem(jovens, a.name + ' ' + it.f.texto);
          if (ach.j) { it.jovemId = ach.j.id; it.jovemNome = ach.j.nome; it.certo = ach.certo; it.anterior = !!(dadosSec[ach.j.id] && dadosSec[ach.j.id].med); }
        } catch (e) { it.erro = e.message; }
        itens.push(it); pintar();
      }
    };
  }

  // ver a ficha médica de um jovem (só leitura) direto do card
  async function ver(sec, id, nome) {
    var ov = document.createElement('div'); ov.className = 'v2p-ov';
    ov.innerHTML = '<div class="v2p-box" style="display:flex;flex-direction:column;max-height:90vh;padding:0;overflow:hidden"><div style="padding:14px 16px 6px;font-size:16px;font-weight:800">🩺 Ficha médica — ' + esc(nome) + '</div><div id="v2vCorpo" style="padding:4px 16px;overflow:auto;flex:1"><div class="mini">Carregando…</div></div>'
      + '<div class="v2p-pe" style="padding:10px 16px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:8px;background:inherit"><button type="button" class="v2p-bt" id="v2vFecha">Fechar</button><button type="button" class="v2p-bt" id="v2vBaixa" style="display:none">⬇ Baixar arquivo</button><button type="button" class="v2p-bt p" id="v2vEdita">✏️ Editar / enviar ficha</button></div></div>';
    document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    $('v2vFecha').onclick = function () { ov.remove(); };
    var pessoa = {}, editando = false;
    async function mostrar() {
      var med = null;
      try { var d = await root.V2_PESSOAS.carregar(sec); pessoa = (d && d[id]) || {}; med = pessoa.med; } catch (e) {}
      var corpo = $('v2vCorpo'), bx = $('v2vBaixa'), be = $('v2vEdita');
      if (editando) {
        be.textContent = '← Voltar à ficha'; bx.style.display = 'none';
        montar(corpo, { sec: sec, id: id, nome: nome, p: pessoa, recarregar: function () {} });
        return;
      }
      be.textContent = '✏️ Editar / enviar ficha';
      if (!med) { corpo.innerHTML = '<div class="mini">Este jovem ainda não tem ficha médica. Use “Editar / enviar ficha” para enviar o PDF ou preencher à mão.</div>'; bx.style.display = 'none'; return; }
      var v = medParaCampos(med.texto), h = '<div class="mini" style="margin-bottom:8px">Ficha de <b>' + new Date(med.em).toLocaleDateString('pt-BR') + '</b> · por ' + esc(med.nomePor || ('Registro ' + med.por)) + '</div>', algum = false;
      h += htmlLeitura(v); algum = !!camposParaMed(v);
      if (!algum) h += '<div class="mini">' + (med.semTexto ? 'O texto desta ficha não foi lido; baixe o arquivo para ver.' : 'Sem campos preenchidos.') + '</div>';
      corpo.innerHTML = h;
      bx.style.display = med.manual ? 'none' : ''; bx.onclick = function () { baixar(sec, id, nome); };
    }
    $('v2vEdita').onclick = function () { editando = !editando; mostrar(); };
    mostrar();
  }

  // PDF de uma ficha (uma ou várias páginas)
  function desenharFichaPdf(P, st, it, nova) {
    var W = P.W, M = 40, L = W - 2 * M, y = 50, VINHO = '#6D1026';
    function garantir(h) { if (y + h > P.H - 44) { P.nova(); y = 50; } }
    if (nova) P.nova();
    P.rect(0, 0, W, 6, VINHO); P.texto(M, y, 'FICHA MÉDICA', { t: 9, b: true, c: VINHO }); y += 20;
    P.texto(M, y, it.nome || '', { t: 16, b: true }); y += 20;
    var linhas = [it.nasc ? 'Nascimento: ' + new Date(it.nasc + 'T12:00:00').toLocaleDateString('pt-BR') : '', it.emerg ? 'Contato de emergência: ' + it.emerg : '', (it.med && it.med.em) ? 'Ficha de ' + new Date(it.med.em).toLocaleDateString('pt-BR') + (it.med.manual ? ' (preenchida à mão)' : ' (arquivo: ' + (it.med.nomeArq || '') + ')') : 'Ficha médica não enviada'].filter(Boolean);
    linhas.forEach(function (l) { P.quebrar(l, L, 10).forEach(function (q) { garantir(14); P.texto(M, y, q, { t: 10, c: '#444444' }); y += 14; }); });
    y += 8; P.rect(M, y, L, 0.8, '#DDDDDD'); y += 16;
    var texto = it.med && it.med.texto ? it.med.texto : (it.med ? '(Ficha em arquivo sem texto legível. Baixe o arquivo original.)' : '');
    texto.split('\n').forEach(function (ln) { P.quebrar(ln || ' ', L, 10).forEach(function (q) { garantir(14); P.texto(M, y, q, { t: 10 }); y += 14; }); });
    P.texto(M, P.H - 24, 'GE Joaninha · documento confidencial · emitido em ' + new Date().toLocaleDateString('pt-BR'), { t: 8, c: '#888888' });
  }
  // ZIP simples (sem compressão) para entregar os arquivos originais de uma vez
  function crc32(u8) { var t = crc32.t; if (!t) { t = crc32.t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } } var r = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) r = t[(r ^ u8[i]) & 255] ^ (r >>> 8); return (r ^ 0xFFFFFFFF) >>> 0; }
  function montarZip(arqs) {
    var enc = new TextEncoder(), partes = [], central = [], off = 0;
    function u16(n) { return [n & 255, (n >> 8) & 255]; } function u32(n) { return [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255]; }
    arqs.forEach(function (a) {
      var nome = enc.encode(a.nome), crc = crc32(a.bytes), tam = a.bytes.length;
      var lh = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(tam), u32(tam), u16(nome.length), u16(0));
      partes.push(new Uint8Array(lh), nome, a.bytes);
      central.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(tam), u32(tam), u16(nome.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nome);
      off += lh.length + nome.length + tam;
    });
    var tc = 0; central.forEach(function (c) { tc += c.length; });
    var fim = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0].concat(u16(arqs.length), u16(arqs.length), u32(tc), u32(off), u16(0)));
    return new Blob(partes.concat(central, [fim]), { type: 'application/zip' });
  }
  function baixarBlob(blob, nome) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  function dataUrlBytes(du) { var b = atob(String(du).split(',')[1] || ''), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  // exportação de todas as fichas médicas de uma seção. jovens: [{id,nome,nasc,emerg,med}]
  async function exportarSecao(sec, jovens, nomeSecao) {
    var ov = document.createElement('div'); ov.className = 'v2p-ov';
    var com = jovens.filter(function (j) { return j.med; }).length;
    ov.innerHTML = '<div class="v2p-box"><div style="font-size:16px;font-weight:800">🩺 Exportar fichas médicas — ' + esc(nomeSecao) + '</div><div class="mini" style="margin:6px 0 12px">' + com + ' de ' + jovens.length + ' jovens têm ficha médica. O arquivo contém dados de saúde: guarde com cuidado.</div>'
      + '<div style="display:flex;flex-direction:column;gap:8px"><button type="button" class="v2p-bt p" id="v2xPdf">📄 PDF único (uma ficha por página, com o texto)</button><button type="button" class="v2p-bt" id="v2xZip">🗂 ZIP com os arquivos originais enviados</button><button type="button" class="v2p-bt" id="v2xFecha">Fechar</button></div><div id="v2xMsg" class="mini" style="margin-top:8px"></div></div>';
    document.body.appendChild(ov);
    $('v2xFecha').onclick = function () { ov.remove(); };
    $('v2xPdf').onclick = function () {
      try {
        var P = root.V2.criarPdf(595, 842), nomes = jovens.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
        if (!nomes.length) { $('v2xMsg').textContent = 'Nenhum jovem na seção.'; return; }
        nomes.forEach(function (j, i) { desenharFichaPdf(P, null, j, i > 0); });
        root.V2.entregarPdf(P.bytes(), 'fichas-medicas-' + root.V2.nomeSeguro(nomeSecao) + '.pdf');
      } catch (e) { $('v2xMsg').textContent = 'Não consegui gerar o PDF: ' + e.message; }
    };
    $('v2xZip').onclick = async function () {
      $('v2xMsg').textContent = 'Reunindo os arquivos…';
      try {
        var r = await fetch(root.urlComAuthFirebase(root.V2_CONFIG.DB_URL + '/fichasMed/' + sec + '.json')), d = (await r.json()) || {}, arqs = [], usados = {};
        jovens.forEach(function (j) {
          var a = d[j.id]; if (!a || !a.dataUrl) return;
          var base = root.V2.nomeSeguro(j.nome) || j.id, ext = a.tipo === 'application/pdf' ? '.pdf' : '.jpg', nome = base + ext, n = 2; while (usados[nome]) nome = base + '-' + (n++) + ext; usados[nome] = 1;
          arqs.push({ nome: nome, bytes: dataUrlBytes(a.dataUrl) });
        });
        if (!arqs.length) { $('v2xMsg').textContent = 'Nenhum arquivo enviado nesta seção (fichas preenchidas à mão não geram arquivo: use o PDF).'; return; }
        baixarBlob(montarZip(arqs), 'fichas-medicas-' + root.V2.nomeSeguro(nomeSecao) + '.zip'); $('v2xMsg').textContent = arqs.length + ' arquivos no ZIP.';
      } catch (e) { $('v2xMsg').textContent = 'Não consegui reunir os arquivos: ' + e.message; }
    };
  }

  // painel dentro da ficha do jovem
  function montar(host, o) {
    var med = (o.p && o.p.med) || null, pend = null, mao = false;
    function desenhar(msg) {
      var h = '';
      if (mao) { formularioMao(host, (pend && pend.f.texto) || (med && med.texto), function (texto) { pend = { f: { texto: texto, dataUrl: pend ? pend.f.dataUrl : null, tipo: pend ? pend.f.tipo : 'manual', nomeArq: pend ? pend.f.nomeArq : 'Preenchida à mão', semTexto: !texto } }; mao = false; desenhar(); }, function () { mao = false; desenhar(); }); return; }
      if (med) {
        h += '<div style="font-size:13px;margin-bottom:6px">Ficha de <b>' + new Date(med.em).toLocaleDateString('pt-BR') + '</b> · enviada por ' + esc(med.nomePor || ('Registro ' + med.por)) + '</div>'
          + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button type="button" class="v2p-bt" id="v2mBaixar">⬇ Baixar arquivo</button>' + (med.texto ? '<button type="button" class="v2p-bt" id="v2mTexto">📄 Ver texto</button>' : '') + '</div><div id="v2mTxt" style="display:none;max-height:220px;overflow:auto;font-size:12px;white-space:pre-wrap;border:1px solid var(--border,#ddd);border-radius:8px;padding:8px;margin-bottom:6px"></div>';
        if (med.semTexto) h += '<div class="mini">O texto desta ficha não pôde ser lido automaticamente; o arquivo está guardado.</div>';
      } else h += '<div class="mini" style="margin-bottom:6px">Nenhuma ficha médica enviada.</div>';
      if (pend) {
        var df = comparar(med && med.texto, pend.f.texto);
        h += '<div class="v2p-aviso"><b>Nova ficha: ' + esc(pend.f.nomeArq) + '</b>' + (med ? '<div style="margin:6px 0">O que mudou em relação à ficha atual:</div>' + htmlDiff(df) : '<div class="mini">Primeira ficha deste jovem.</div>') + (pend.f.semTexto ? '<div class="mini">Não consegui ler o texto; só o arquivo será guardado, sem comparação.</div>' : '')
          + '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="v2p-bt" id="v2mDesc">Descartar</button><button type="button" class="v2p-bt p" id="v2mEf">Efetivar</button></div></div>';
      } else h += '<label>' + (med ? 'Enviar ficha atualizada' : 'Enviar ficha') + ' (PDF ou foto)</label><input type="file" id="v2mArq" accept="application/pdf,image/*"><div style="margin-top:8px"><button type="button" class="v2p-bt" id="v2mMao">✍️ ' + (med ? 'Editar à mão' : 'Preencher à mão') + '</button></div>';
      h += '<div id="v2mMsg" class="mini" style="margin-top:6px">' + esc(msg || '') + '</div>';
      host.innerHTML = h;
      var bm = $('v2mMao'); if (bm) bm.onclick = function () { mao = true; desenhar(); };
      var b = $('v2mBaixar'); if (b) b.onclick = function () {
        if (med && med.manual) { var P = root.V2.criarPdf(595, 842); desenharFichaPdf(P, null, { nome: o.nome, med: med }, false); root.V2.entregarPdf(P.bytes(), 'ficha-medica-' + root.V2.nomeSeguro(o.nome) + '.pdf'); }
        else baixar(o.sec, o.id, o.nome);
      };
      var t = $('v2mTexto'); if (t) t.onclick = function () { var x = $('v2mTxt'); x.style.display = x.style.display === 'none' ? '' : 'none'; x.textContent = med.texto; };
      var inp = $('v2mArq'); if (inp) inp.onchange = async function () {
        if (!inp.files[0]) return;
        try {
          var f = await lerFicha(inp.files[0], function (s) { var m = $('v2mMsg'); if (m) m.textContent = s; });
          if (f.texto) { var ex = extrairCampos(f.texto, f.bruto); f.texto = Object.keys(ex).length ? camposParaMed(ex) : medParaTextoBruto(f.texto); mao = true; }
          pend = { f: f }; desenhar();
        } catch (e) { desenhar(e.message); }
      };
      var ef = $('v2mEf'); if (ef) ef.onclick = async function () {
        ef.disabled = true; try { med = await gravarFicha(o.sec, o.id, o.nome, pend.f); pend = null; if (o.recarregar) o.recarregar(); desenhar('Ficha gravada.'); } catch (e) { ef.disabled = false; $('v2mMsg').textContent = e.message; }
      };
      var dc = $('v2mDesc'); if (dc) dc.onclick = function () { pend = null; desenhar(); };
    }
    desenhar();
  }

  // envio em lote (tela "Fichas 120"): cada arquivo é ligado a um jovem pelo nome (no arquivo ou no texto)
  async function lote(arquivos, sec, jovens, host) {
    var itens = [];
    host.innerHTML = '<div class="mini">Lendo as fichas médicas…</div>';
    var dadosSec = await root.V2_PESSOAS.carregar(sec);
    for (var i = 0; i < arquivos.length; i++) {
      var a = arquivos[i], it = { arq: a, nome: a.name, ok: false };
      try {
        it.f = await lerFicha(a, function (s) { host.innerHTML = '<div class="mini">' + esc(a.name) + ': ' + esc(s) + '</div>'; });
        var alvo = norm(a.name + ' ' + it.f.texto.slice(0, 1500)), melhor = null, pts = 0;
        jovens.forEach(function (j) { var tk = norm(j.nome).split(' ').filter(function (x) { return x.length > 2; }); if (tk.length < 2) return; var c = tk.filter(function (x) { return alvo.indexOf(x) >= 0; }).length; if (c === tk.length && c > pts) { pts = c; melhor = j; } });
        if (melhor) { it.jovem = melhor; var ant = dadosSec[melhor.id] && dadosSec[melhor.id].med; it.df = ant ? comparar(ant.texto, it.f.texto) : null; it.novo = !ant; it.ok = true; }
      } catch (e) { it.erro = e.message; }
      itens.push(it);
    }
    function pintar() {
      host.innerHTML = '<div class="v2p"><div class="v2p-sec">🩺 Fichas médicas lidas</div>' + itens.map(function (it, k) {
        if (it.feito) return '<div class="v2p-aviso">✓ ' + esc(it.jovem.nome) + ' — ficha gravada.</div>';
        if (it.erro) return '<div class="v2p-aviso" style="border-color:#b3261e">' + esc(it.nome) + ': ' + esc(it.erro) + '</div>';
        if (!it.ok) return '<div class="v2p-aviso">' + esc(it.nome) + ': não encontrei o jovem desta ficha (o nome completo precisa aparecer no arquivo ou no texto). Envie esta ficha pela aba Fichas do jovem.</div>';
        return '<div class="v2p-aviso"><b>' + esc(it.jovem.nome) + '</b> <span class="mini">(' + esc(it.nome) + ')</span>' + (it.novo ? '<div class="mini">Primeira ficha médica.</div>' : htmlDiff(it.df)) + '<button type="button" class="v2p-bt p" style="margin-top:6px" onclick="V2_FICHAMED._ef(' + k + ')">Efetivar</button></div>';
      }).join('') + '</div>';
    }
    lote._it = itens; lote._pintar = pintar; lote._sec = sec; pintar();
  }
  root.V2_FICHAMED = {
    montar: montar, ver: ver, importarGeral: importarGeral, extrairCampos: extrairCampos, exportarSecao: exportarSecao, lerFicha: lerFicha, comparar: comparar, campos: campos, lote: lote,
    _ef: async function (k) { var it = lote._it[k]; try { await gravarFicha(lote._sec, it.jovem.id, it.jovem.nome, it.f); it.feito = true; } catch (e) { it.erro = e.message; } lote._pintar(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Calendário do grupo — atividades do grupo, do distrito, da região e nacionais, com janelas de execução (MUTECO, MUTCOM…).
   Dados em /grupoCal/<id> {nome, ini, fim, local, secoes:[...], origem, janela, criadoTropa, por}.
   Importação de Excel/CSV/PDF: o arquivo é lido no aparelho, vira uma lista para conferir e NÃO é guardado.
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return;
  var NOMES = { alcateia: '🐺 Alcateia', escoteira: '⚜️ Tropa Escoteira', senior: '🧭 Tropa Sênior', cla: '🔥 Clã Pioneiro' };
  var SECS = ['alcateia', 'escoteira', 'senior', 'cla'];
  var filtroSec = '';
  var ORIG = { grupo: ['Grupo', '#1b6e3a'], local: ['Local', '#2e7d32'], distrito: ['Distrital', '#1565c0'], regiao: ['Regional', '#7b1fa2'], nacional: ['Nacional', '#e65100'], internacional: ['Internacional', '#c2185b'], secao: ['Calendário da seção', '#00796b'] };
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var cfg = null, eventos = {}, marcas = [], mes = null, equipe = {}; var pickAberto = false, pickAno = 0;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dBR(s) { var p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function sessao() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function url(p) { return cfg && cfg.publico ? root.V2_CONFIG.DB_URL + p + '.json' : root.urlComAuthFirebase(root.V2_CONFIG.DB_URL + p + '.json'); }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function ehDir() { return !!(root.ehDiretoriaSessao && root.ehDiretoriaSessao()); }
  function escolheSecoes() { return ehDir() && !(cfg && cfg.secao); }
  function minhaSecao() { return cfg && cfg.secao; }
  function injetarCss() {
    if ($('v2cCss')) return;
    var st = document.createElement('style'); st.id = 'v2cCss';
    st.textContent = '.v2c{padding:12px 14px}.v2c-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.v2c-top h3{flex:1;margin:0;font-size:16px;text-align:center;min-width:130px}'
      + '.v2c-bt{border:1px solid var(--border,#ddd);background:var(--card,#fff);color:inherit;border-radius:10px;padding:9px 13px;font-weight:700;font-size:13px;cursor:pointer}.v2c-bt.p{background:#1b6e3a;color:#fff;border-color:#1b6e3a}'
      + '.v2c-g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}.v2c-h{font-size:10px;font-weight:800;text-align:center;opacity:.6}'
      + '.v2c-d{min-height:50px;border:1px solid var(--border,#ddd);border-radius:8px;padding:3px;font-size:11px;background:var(--card,#fff);cursor:pointer;overflow:hidden}.v2c-d.fora{opacity:.35}.v2c-d.hoje{outline:2px solid #1b6e3a}.v2c-d.sab{background:rgba(27,110,58,.07)}'
      + '.v2c-dots{display:flex;flex-wrap:wrap;gap:2px;margin-top:3px}.v2c-dot{width:9px;height:9px;border-radius:50%}.v2c-dot.j{border-radius:2px;opacity:.55}.v2c-em{font-size:11px;line-height:1}'
      + '.v2c-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;margin:10px 0}.v2c-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:middle}'
      + '.v2c-it{display:flex;gap:8px;align-items:flex-start;padding:9px 11px;border:1px solid var(--border,#ddd);border-left:5px solid #888;border-radius:10px;margin-bottom:6px;background:var(--card,#fff);font-size:13px}.v2c-it .q{flex:1;min-width:0}.v2c-it small{opacity:.7;display:block}'
      + '.v2c-jn{margin:8px 0;font-size:12px}.v2c-jb{position:relative;height:20px;background:rgba(0,0,0,.06);border-radius:6px;margin-top:3px;overflow:hidden}.v2c-jb span{position:absolute;top:0;bottom:0;border-radius:6px;opacity:.85;color:#fff;font-size:10px;line-height:20px;padding:0 5px;white-space:nowrap;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.25) 0 6px,transparent 6px 12px)}'
      + '.v2c-sec{margin:14px 0 6px;font-weight:800;font-size:14px}.v2c-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100040;display:flex;align-items:center;justify-content:center;padding:12px}.v2c-box{background:var(--card,#fff);color:var(--text,#1a1a1a);border-radius:8px;padding:16px;width:100%;max-width:560px;max-height:90vh;overflow:auto;box-sizing:border-box}'
      + '.v2c-box select,.v2c-box option{background:#fff;color:#1a1a1a}.v2c-box select{cursor:pointer}.v2c-box label{display:block;font-size:11px;font-weight:700;margin:10px 0 3px;opacity:.75;text-transform:uppercase}.v2c-box input[type=text],.v2c-box input[type=date],.v2c-box select{width:100%;box-sizing:border-box;padding:9px;border:1px solid var(--border,#ccc);border-radius:8px;font-size:14px;background:var(--card,#fff);color:inherit}'
      + 'body.v2c-sem-lista #cal-lista,body.v2c-sem-lista #listaEventos,body.v2c-sem-lista #cal-2s26,body.v2c-sem-lista #cal-1s27,body.v2c-sem-lista .cal-legend,.v2c-oculto{display:none!important}'
      + '.v2c-box:has(>.v2c-cab){padding:0;display:flex;flex-direction:column;overflow:hidden}.v2c-box>.v2c-pe:last-child{position:static!important;margin:0!important;padding:10px 16px!important;flex:none}.v2c-box>.v2c-corpo,.v2c-box>#v2cCardCorpo{overflow:auto;flex:0 1 auto;min-height:0}.v2c-cab{flex:none;padding:14px 16px 8px;font-size:16px;font-weight:800}.v2c-corpo{padding:4px 16px 12px;overflow:auto;flex:1}.v2c-pe{position:sticky;bottom:0;padding:10px 16px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:8px;justify-content:flex-end;background:inherit}'
      + '.v2c-ck{display:flex;gap:6px;align-items:center;font-size:13px;margin:4px 0;text-transform:none!important;font-weight:600!important;opacity:1!important}.v2c-imp{border:1px solid var(--border,#ddd);border-radius:10px;padding:8px;margin-bottom:6px;font-size:12px}.v2c-imp input[type=text],.v2c-imp input[type=date]{padding:6px!important;font-size:12px!important}.v2c-imp .l{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px}';
    document.head.appendChild(st);
  }
  function ano() { return mes ? mes.getFullYear() : new Date().getFullYear(); }
  function visiveis() {
    return Object.keys(eventos).map(function (k) { var e = eventos[k]; e.id = k; return e; }).filter(function (e) {
      if (!e || !e.ini) return false;
      var s = e.secoes ? (Array.isArray(e.secoes) ? e.secoes : Object.keys(e.secoes).map(function (k2) { return e.secoes[k2]; })) : [];
      e._s = s;
      return (!cfg.secao && !filtroSec) || s.indexOf(cfg.secao || filtroSec) >= 0;
    }).concat(antigos());
  }
  // atividades lançadas no calendário antigo de cada seção (cada página expõe window.calSecaoEventos)
  function antigos() {
    var out = [];
    if (!cfg.secao) {
      var tot = root.calSecoesAntigas || {};
      Object.keys(tot).forEach(function (sc) {
        if (filtroSec && sc !== filtroSec) return;
        (tot[sc] || []).forEach(function (e, i) { if (e && e.ini && /^\d{4}-\d{2}-\d{2}/.test(e.ini)) out.push({ id: 'old' + sc + i, nome: e.nome || 'Atividade', ini: e.ini.slice(0, 10), fim: e.fim && e.fim > e.ini ? e.fim : null, local: e.local || null, origem: 'secao', janela: false, _s: [sc], _old: true, _pres: e.pres || 0 }); });
      });
      return out;
    }
    if (typeof root.calSecaoEventos !== 'function') return [];
    try { root.calSecaoEventos().forEach(function (e, i) { if (e && e.ini && /^\d{4}-\d{2}-\d{2}/.test(e.ini)) out.push({ id: 'old' + i, nome: e.nome || 'Atividade', ini: e.ini.slice(0, 10), fim: e.fim && e.fim > e.ini ? e.fim : null, local: e.local || null, origem: 'secao', janela: false, _s: [cfg.secao], _old: true, _eid: e.id, _pres: e.pres || 0 }); }); } catch (x) {}
    return out;
  }
  // atividade que só tem o mês: não marca os dias, aparece numa lista própria do mês
  function semData(e) { return !!e.janela && /sem data fechada|data a definir/.test(norm(e.nome)); }
  function noDia(e, d) { return e.ini <= d && (e.fim || e.ini) >= d; }
  function cor(e) { return (ORIG[e.origem] || ORIG.grupo)[1]; }
  function podeMexer(e) {
    if (cfg && cfg.publico) return false;
    if (e._old) return false;
    if (ehDir() && !cfg.secao) return true;
    return e.criadoTropa && e.criadoTropa === minhaSecao() && e._s.length === 1;
  }
  async function carregar() {
    try { var r = await fetch(url('/grupoCal')); var d = await r.json(); eventos = d && !d.error ? d : {}; } catch (e) { eventos = eventos || {}; }
    if (cfg.publico) { marcas = []; return; }
    try { var r2 = await fetch(url('/equipe')); var q = await r2.json(); equipe = q && !q.error ? q : {}; } catch (e2) {}
    marcas = [];
    try {
      if (cfg.secao && root.V2_PESSOAS) {
        var ds = await root.V2_PESSOAS.carregar(cfg.secao);
        Object.keys(ds || {}).forEach(function (id) { var p = ds[id]; if (p && typeof p === 'object' && (p.nasc || p.promessa)) marcas.push({ nome: p.nomeSocial || p.tela || p.nome || 'Jovem', nasc: p.nasc, promessa: p.promessa }); });
      } else if (!cfg.secao && root.V2_PESSOAS && ehDir()) {
        var ch = await root.V2_PESSOAS.carregar('chefes');
        Object.keys(ch || {}).forEach(function (uid) { var p = ch[uid]; if (p && typeof p === 'object' && (p.nasc || p.promessa)) marcas.push({ nome: p.nomeSocial || (equipe[uid] && equipe[uid].nome) || 'Chefe', nasc: p.nasc, promessa: p.promessa }); });
      }
    } catch (e3) {}
  }
  // formulário de atividade da própria seção (cada página tem o seu); abre como pop-up, igual à edição
  function cabForm() { return document.getElementById('cabecalhoAddEvento') || document.getElementById('cabecalhoAddEventoSr'); }
  function secaoTemForm() { var c = cabForm(); if (!c || c.style.display === 'none') return false; try { if (typeof root.MODO_VIEW !== 'undefined' && root.MODO_VIEW) return false; } catch (e) {} return true; }
  function novaSecao() {
    var c = cabForm(); if (!c) return; var sr = c.id === 'cabecalhoAddEventoSr', body = c.nextElementSibling;
    if (document.getElementById('v2PopTtl')) return;
    if (body && body.style.display === 'none') c.click();
    var cancela = root[sr ? 'cancelarEdicaoEventoSr' : 'cancelarEdicaoEvento'];
    var botoes = sr ? ['btnSalvarEventoSr', 'btnCancelarEdicaoEventoSr'] : ['btnSalvarEvento', 'btnCancelarEdicaoEvento', 'btnCancelarEvento'];
    root.V2_POPUP.abrir(c.id, cancela, botoes);
    var t = document.getElementById('v2PopTtl'); if (t) t.textContent = '➕ Nova atividade';
    botoes.forEach(function (id) { var b = document.getElementById(id); if (b && /cancel/i.test(id)) b.style.display = ''; });
    var n = document.getElementById(sr ? 'eventoNomeSr' : 'eventoNome'); if (n) try { n.focus(); } catch (e) {}
  }
  function desenhar() {
    var box = $(cfg.container); if (!box) return;
    var evs = visiveis(), y = mes.getFullYear(), m = mes.getMonth(), hojeIso = iso(new Date());
    var prim = new Date(y, m, 1), ult = new Date(y, m + 1, 0), ini = new Date(prim); ini.setDate(1 - prim.getDay());
    var marc = root.V2_PESSOAS && !cfg.publico ? root.V2_PESSOAS.eventosDoAno(marcas, y) : [];
    var h = '<div class="v2c"><div class="v2c-top"><button class="v2c-bt" aria-label="Mês anterior" onclick="V2_CAL._m(-1)">‹</button><button class="v2c-bt' + (pickAberto ? ' p' : '') + '" style="flex:1;font-size:15px;font-weight:700;min-width:130px" aria-label="Escolher mês e ano" onclick="V2_CAL._pk()">' + MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + ' de ' + y + ' ▾</button><button class="v2c-bt" aria-label="Próximo mês" onclick="V2_CAL._m(1)">›</button><button class="v2c-bt" onclick="V2_CAL._m(0)">Hoje</button></div>';
    if (pickAberto) {
      h += '<div style="border:1px solid #ddd;border-radius:10px;padding:10px;margin-bottom:10px"><div class="v2c-top" style="margin-bottom:8px"><button class="v2c-bt" aria-label="Ano anterior" onclick="V2_CAL._pa(-1)">‹</button><b style="flex:1;text-align:center">' + pickAno + '</b><button class="v2c-bt" aria-label="Próximo ano" onclick="V2_CAL._pa(1)">›</button></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">' +
        MESES.map(function (nm, k) { return '<button class="v2c-bt' + (k === m && pickAno === y ? ' p' : '') + '" onclick="V2_CAL._pm(' + k + ')">' + nm.charAt(0).toUpperCase() + nm.slice(1, 3) + '</button>'; }).join('') + '</div></div>';
    }
    h += '<div class="v2c-top">' + (!cfg.publico && ehDir() && !cfg.secao ? '<button class="v2c-bt p" onclick="V2_CAL._novo()">➕ Atividade do grupo</button>' : '') + (!cfg.publico && cfg.secao && secaoTemForm() ? '<button class="v2c-bt p" onclick="V2_CAL._novaSecao()">➕ Atividade da seção</button>' : '') + (!cfg.publico && cfg.podeImportar !== false ? '<button class="v2c-bt" onclick="V2_CAL._imp()">📥 Importar calendário</button>' : '') + '<button class="v2c-bt" onclick="V2_CAL._m(0)">Hoje</button></div>';
    if (!cfg.secao) {
      h += '<div class="v2c-top" style="flex-wrap:wrap;gap:6px">' + [['', 'Todas as seções']].concat(SECS.map(function (s2) { return [s2, NOMES[s2] || s2]; })).map(function (o) { return '<button class="v2c-bt' + (filtroSec === o[0] ? ' p' : '') + '" onclick="V2_CAL._fs(\'' + o[0] + '\')">' + esc(o[1]) + '</button>'; }).join('') + '</div>' + (root.calSecoesCarregando ? '<div style="font-size:12px;opacity:.7;margin:4px 0">⏳ Lendo o calendário de cada seção…</div>' : '');
    }
    h += '<div class="v2c-g">' + ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (x) { return '<div class="v2c-h">' + x + '</div>'; }).join('');
    for (var i = 0; i < 42; i++) {
      var d = new Date(ini); d.setDate(ini.getDate() + i); var di = iso(d);
      if (i >= 35 && d.getMonth() !== m) break;
      var es = evs.filter(function (e) { return noDia(e, di) && !semData(e); }), ms = marc.filter(function (x) { return x.data === di; });
      h += '<div class="v2c-d' + (d.getMonth() !== m ? ' fora' : '') + (di === hojeIso ? ' hoje' : '') + (d.getDay() === 6 ? ' sab' : '') + '" onclick="V2_CAL._dia(\'' + di + '\')"><b>' + d.getDate() + '</b><div class="v2c-dots">'
        + es.slice(0, 5).map(function (e) { return '<span class="v2c-dot' + (e.janela ? ' j' : '') + '" style="background:' + cor(e) + '"></span>'; }).join('') + (es.length > 5 ? '+' : '')
        + ms.slice(0, 3).map(function (x) { return '<span class="v2c-em">' + (x.tipo === 'aniv' ? '🎂' : '⭐') + '</span>'; }).join('') + '</div></div>';
    }
    h += '</div><div class="v2c-leg">' + Object.keys(ORIG).map(function (k) { return '<span><i style="background:' + ORIG[k][1] + '"></i>' + ORIG[k][0] + '</span>'; }).join('') + '<span>▬ janela de execução</span>' + (cfg.publico ? '' : '<span>🎂 aniversário</span><span>⭐ estrela de promessa</span>') + '</div>';
    var p0 = iso(prim), p1 = iso(ult);
    var jan = evs.filter(function (e) { return e.janela && !semData(e) && e.ini <= p1 && (e.fim || e.ini) >= p0; });
    var semDt = evs.filter(function (e) { return semData(e) && e.ini <= p1 && (e.fim || e.ini) >= p0; });
    if (jan.length) {
      h += '<div class="v2c-sec">Janelas de execução neste mês</div>';
      var dias = ult.getDate();
      jan.forEach(function (e) {
        var a = e.ini < p0 ? 1 : +e.ini.slice(8), b = (e.fim || e.ini) > p1 ? dias : +(e.fim || e.ini).slice(8);
        h += '<div class="v2c-jn"><b>' + esc(e.nome) + '</b> <small>' + dBR(e.ini) + ' a ' + dBR(e.fim || e.ini) + '</small><div class="v2c-jb"><span style="left:' + ((a - 1) / dias * 100) + '%;width:' + ((b - a + 1) / dias * 100) + '%;background:' + cor(e) + '">' + a + '–' + b + '</span></div></div>';
      });
    }
    var doMes = evs.filter(function (e) { return !e.janela && e.ini <= p1 && (e.fim || e.ini) >= p0; }).sort(function (a, b) { return a.ini < b.ini ? -1 : 1; });
    h += '<div class="v2c-sec" id="v2cLista">Atividades do mês</div>' + (doMes.length ? doMes.map(item).join('') : '<div style="opacity:.7;font-size:13px">Nenhuma atividade do grupo neste mês.</div>');
    if (semDt.length) h += '<div class="v2c-sec">Neste mês, sem data fechada</div>' + semDt.map(item).join('');
    var mm = marc.filter(function (x) { return x.data >= p0 && x.data <= p1; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    if (mm.length) h += '<div class="v2c-sec">Datas de pessoas</div>' + mm.map(function (x) { return '<div class="v2c-it" data-ini="' + x.data + '" data-fim="' + x.data + '" style="border-left-color:#f9a825"><div class="q">' + esc(x.titulo) + '<small>' + dBR(x.data) + '</small></div></div>'; }).join('');
    h += '</div>';
    box.innerHTML = h;
  }
  function mesesDe(e) { var a = +e.ini.slice(5, 7) - 1, b = +(e.fim || e.ini).slice(5, 7) - 1; return MESES[a] + (b !== a ? ' a ' + MESES[b] : '') + ' de ' + e.ini.slice(0, 4); }
  function item(e) {
    var o = ORIG[e.origem] || ORIG.grupo;
    return '<div class="v2c-it" ' + (semData(e) ? '' : 'data-ini="' + esc(e.ini) + '" data-fim="' + esc(e.fim || e.ini) + '" ') + 'style="border-left-color:' + o[1] + ';cursor:pointer" title="Abrir a atividade" onclick="V2_CAL._abrir(\'' + String(e.id).replace(/'/g, '') + '\')"><div class="q"><b>' + esc(e.nome) + '</b><small>' + (semData(e) ? mesesDe(e) : dBR(e.ini) + (e.fim && e.fim !== e.ini ? ' a ' + dBR(e.fim) : '')) + (e.local ? ' · ' + esc(e.local) : '') + (e._pres ? ' · 👥 ' + e._pres + (e._pres === 1 ? ' presente' : ' presentes') : '') + '</small><small>' + o[0] + ' · ' + e._s.map(function (s) { return NOMES[s] || s; }).join(', ') + '</small></div></div>';
  }
  // abre a atividade em pop-up: se a seção tem o card completo (presença, relato, editar), ele é mostrado aqui dentro; senão, um resumo
  function abrirAtividade(id) {
    var e = visiveis().filter(function (x) { return String(x.id) === String(id); })[0]; if (!e) return;
    if (e._old && e._eid && document.getElementById('evcard-' + e._eid)) return abrirCard(e._eid, e);
    var o = ORIG[e.origem] || ORIG.grupo;
    overlay('<div class="v2c-cab">' + esc(e.nome) + '</div><div class="v2c-corpo"><div style="font-size:14px;line-height:1.7">📅 ' + (semData(e) ? mesesDe(e) : dBR(e.ini) + (e.fim && e.fim !== e.ini ? ' a ' + dBR(e.fim) : '')) + (e.local ? '<br>📍 ' + esc(e.local) : '') + '<br><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + o[1] + ';margin-right:6px"></span>' + o[0] + '<br>👥 ' + e._s.map(function (s) { return NOMES[s] || s; }).join(', ') + (e.janela ? '<br>▬ Janela de execução' : '') + (e.por ? '<br><span style="opacity:.7">Cadastrada por ' + esc(e.por) + '</span>' : '') + '</div></div>'
      + '<div class="v2c-pe">' + (podeMexer(e) ? '<button class="v2c-bt p" onclick="V2_CAL._ed(\'' + e.id + '\')">Editar</button>' : '') + '<button class="v2c-bt" onclick="V2_CAL._fechar()">Fechar</button></div>');
  }
  var cardAberto = null;
  function fecharCard() {
    if (!cardAberto) return; clearInterval(cardAberto.t);
    var el = cardAberto.el; if (cardAberto.home && cardAberto.home.isConnected && el) { el.style.margin = cardAberto.margem; cardAberto.home.appendChild(el); } else if (el && el.parentNode) el.parentNode.removeChild(el);
    var o = $('v2cCard'); if (o) o.remove(); cardAberto = null;
  }
  function abrirCard(eid, e) {
    fecharCard(); fechar();
    var el = document.getElementById('evcard-' + eid); if (!el) return;
    var o = document.createElement('div'); o.className = 'v2c-ov'; o.id = 'v2cCard'; o.style.zIndex = 100015;
    o.innerHTML = '<div class="v2c-box" style="padding:0;display:flex;flex-direction:column;max-height:92vh;max-width:640px;width:100%"><div class="v2c-cab">' + esc(e.nome) + '</div><div class="v2c-corpo" id="v2cCardCorpo" style="padding:6px"></div><div class="v2c-pe"><button class="v2c-bt" id="v2cCardFecha">Fechar</button></div></div>';
    document.body.appendChild(o);
    var corpo = $('v2cCardCorpo');
    cardAberto = { eid: eid, el: el, home: el.parentNode, margem: el.style.margin };
    el.style.margin = '0'; corpo.appendChild(el);
    $('v2cCardFecha').onclick = function () { fecharCard(); desenhar(); }; o.addEventListener('mousedown', function (ev) { if (ev.target === o) { fecharCard(); desenhar(); } });
    // a seção redesenha a lista a cada marcação: troca o card antigo pelo novo, mantendo rolagem e partes abertas
    cardAberto.t = setInterval(function () {
      // atividade removida pelo próprio card (🗑️ Remover): fecha o pop-up e atualiza a lista, senão parece que nada aconteceu
      var vivo = true; try { vivo = root.calSecaoEventos().some(function (x) { return String(x.id) === String(eid); }); } catch (er) {}
      if (!vivo) { fecharCard(); desenhar(); return; }
      var todos = document.querySelectorAll('[id="evcard-' + eid + '"]'), novo = null;
      for (var i = 0; i < todos.length; i++) if (!corpo.contains(todos[i])) novo = todos[i];
      if (!novo) return;
      var abertos = Array.prototype.map.call(cardAberto.el.querySelectorAll('details'), function (d) { return d.open; }), st = corpo.scrollTop;
      cardAberto.home = novo.parentNode; cardAberto.margem = novo.style.margin; novo.style.margin = '0';
      cardAberto.el.replaceWith(novo); cardAberto.el = novo;
      Array.prototype.forEach.call(novo.querySelectorAll('details'), function (d, k) { if (abertos[k]) d.open = true; });
      corpo.scrollTop = st;
    }, 250);
  }
  function fechar() { var o = $('v2cOv'); if (o) o.remove(); }
  function overlay(html) { fechar(); var o = document.createElement('div'); o.className = 'v2c-ov'; o.id = 'v2cOv'; o.innerHTML = '<div class="v2c-box">' + html + '</div>'; o.addEventListener('click', function (e) { if (e.target === o) fechar(); }); document.body.appendChild(o); }
  function checksSecoes(sel, prefixo) {
    if (!escolheSecoes()) return '<div style="font-size:13px">Seção: <b>' + (NOMES[minhaSecao()] || '') + '</b></div>';
    return SECS.map(function (s) { return '<label class="v2c-ck"><input type="checkbox" class="' + prefixo + '" value="' + s + '"' + (sel.indexOf(s) >= 0 ? ' checked' : '') + '> ' + NOMES[s] + '</label>'; }).join('');
  }
  function lerChecks(prefixo) {
    if (!escolheSecoes()) return [minhaSecao()];
    return Array.prototype.map.call(document.querySelectorAll('.' + prefixo + ':checked'), function (c) { return c.value; });
  }
  function formulario(e) {
    var novo = !e; e = e || { nome: '', ini: '', fim: '', local: '', origem: 'grupo', janela: false, _s: SECS.slice() };
    overlay('<h3 style="margin:0 0 6px">' + (novo ? 'Nova atividade' : 'Editar atividade') + '</h3><label>Nome</label><input type="text" id="v2cN" value="' + esc(e.nome) + '"><label>Início</label><input type="date" id="v2cI" value="' + esc(e.ini) + '"><label>Fim (se durar mais de um dia)</label><input type="date" id="v2cF" value="' + esc(e.fim || '') + '"><label>Local</label><input type="text" id="v2cL" value="' + esc(e.local || '') + '">'
      + (escolheSecoes() ? '<label>Origem</label><select id="v2cO">' + Object.keys(ORIG).filter(function (k) { return k !== 'secao'; }).map(function (k) { return '<option value="' + k + '"' + (k === e.origem ? ' selected' : '') + '>' + ORIG[k][0] + '</option>'; }).join('') + '</select>' : '')
      + '<label class="v2c-ck"><input type="checkbox" id="v2cJ"' + (e.janela ? ' checked' : '') + '> Janela de execução (a seção escolhe o dia dentro do intervalo, como MUTECO e MUTCOM)</label><label>Seções participantes</label>' + checksSecoes(e._s, 'v2cS')
      + '<div id="v2cErro" style="color:#c0392b;font-size:12px;margin-top:6px"></div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="v2c-bt p" id="v2cOk">Salvar</button><button class="v2c-bt" onclick="V2_CAL._fechar()">Cancelar</button>' + (novo ? '' : '<button class="v2c-bt" style="margin-left:auto;color:#c0392b" id="v2cDel">Excluir</button>') + '</div>');
    $('v2cOk').onclick = async function () {
      var n = $('v2cN').value.trim(), i = $('v2cI').value, f = $('v2cF').value, s = lerChecks('v2cS');
      if (!n || !i) { $('v2cErro').textContent = 'Informe o nome e a data de início.'; return; }
      if (f && f < i) { $('v2cErro').textContent = 'O fim não pode ser antes do início.'; return; }
      if (!s.length) { $('v2cErro').textContent = 'Escolha ao menos uma seção.'; return; }
      var sess = sessao();
      var obj = { nome: n, ini: i, fim: f || null, local: $('v2cL').value.trim() || null, origem: $('v2cO') ? $('v2cO').value : (e.origem || 'distrito'), janela: $('v2cJ').checked, secoes: s, criadoTropa: e.criadoTropa || (escolheSecoes() ? 'diretoria' : minhaSecao()), por: sess.nome || null };
      await gravar(novo ? 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : e.id, obj);
    };
    if (!novo) $('v2cDel').onclick = async function () { if (!confirm('Excluir esta atividade?')) return; await gravar(e.id, null); };
  }
  async function gravar(id, obj) {
    try {
      var r = await fetch(url('/grupoCal/' + id), { method: obj ? 'PUT' : 'DELETE', headers: { 'Content-Type': 'application/json' }, body: obj ? JSON.stringify(obj) : undefined });
      if (!r.ok) throw new Error('perm');
      if (obj) eventos[id] = obj; else delete eventos[id];
      fechar(); desenhar();
    } catch (e) { var er = $('v2cErro'); if (er) er.textContent = 'O banco não aceitou. O admin precisa publicar as regras novas do Firebase.'; else alert('O banco não aceitou. O admin precisa publicar as regras novas do Firebase.'); }
  }

  /* ---------- leitura de datas em texto ---------- */
  var MESRX = '(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\\.?';
  var MIDX = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  function mk(a, m, d, padrao) { a = a ? +a : padrao; if (a < 100) a += 2000; if (m < 1 || m > 12 || d < 1 || d > 31) return null; return a + '-' + pad(m) + '-' + pad(d); }
  function parseDatas(texto, padrao) {
    var t = norm(texto).replace(/\s+/g, ' '), nome = t, r, ini = null, fim = null;
    function cortar(rx) { nome = nome.replace(rx, ' '); }
    // 12 a 14/03[/2026] | 12 e 13 de março
    var c = new RegExp('(?<![\\d\\/.\\-])(\\d{1,2})\\s*(?:a|e|ao|ate|-|–)\\s*(\\d{1,2})\\s*(?:\\/|de\\s+| )\\s*(\\d{1,2}|' + MESRX + ')(?:\\s*(?:\\/|de\\s+| )\\s*(\\d{2,4}))?'), mc = c.exec(t);
    if (mc) {
      var mm = /^\d/.test(mc[3]) ? +mc[3] : MIDX[mc[4]]; ini = mk(mc[6], mm, +mc[1], padrao); fim = mk(mc[6], mm, +mc[2], padrao);
      if (ini && fim) { cortar(c); return { ini: ini, fim: fim, resto: nome }; }
    }
    var toks = [], rxs = [new RegExp('(\\d{1,2})[\\/.\\-](\\d{1,2})(?:[\\/.\\-](\\d{2,4}))?', 'g'), new RegExp('(\\d{1,2})\\s*(?:de\\s+)?' + MESRX + '(?:\\s*(?:de\\s+)?(\\d{4}))?', 'g')];
    var m1; while ((m1 = rxs[0].exec(t))) toks.push({ i: m1.index, d: mk(m1[3], +m1[2], +m1[1], padrao) });
    while ((m1 = rxs[1].exec(t))) toks.push({ i: m1.index, d: mk(m1[4], MIDX[m1[2]], +m1[1], padrao) });
    toks = toks.filter(function (x) { return x.d; }).sort(function (a, b) { return a.i - b.i; });
    if (!toks.length) return null;
    ini = toks[0].d; fim = toks.length > 1 ? toks[toks.length - 1].d : null; if (fim && fim < ini) { var tmp = ini; ini = fim; fim = tmp; }
    nome = nome.replace(rxs[0], ' ').replace(rxs[1], ' ');
    return { ini: ini, fim: fim === ini ? null : fim, resto: nome };
  }
  function limparNome(orig, resto) {
    // devolve o texto original sem as datas, mantendo maiúsculas
    var s = String(orig).replace(/\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?/g, ' ').replace(new RegExp('\\d{1,2}\\s*(?:de\\s+)?' + MESRX + '(?:\\s*(?:de\\s+)?\\d{4})?', 'gi'), ' ').replace(/\b\d{1,2}\s*(?:a|e|ao|até|-|–)\s*(?=\s|$)/gi, ' ');
    s = s.replace(/[|;–\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    for (var k = 0; k < 3; k++) s = s.replace(/^(a|e|até|ate|ao|de|em)\s+/i, '').replace(/\s+(a|e|até|ate|ao|de|em)$/i, '').trim();
    return s;
  }
  function janelaProvavel(nome, ini, fim) { return /mut(eco|com)|prazo|janela|periodo de|inscric/.test(norm(nome)) || (!!fim && (new Date(fim) - new Date(ini)) / 864e5 >= 14); }
  function carregarScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('Não consegui carregar o leitor de planilhas. Confira a internet.')); }; document.head.appendChild(s); }); }
  async function linhasPdf(arq) {
    if (!root.pdfjsLib) { await carregarScript('Apoio/vendor/pdfjs/pdf.min.js'); root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'Apoio/vendor/pdfjs/pdf.worker.min.js'; }
    var doc = await root.pdfjsLib.getDocument({ data: await arq.arrayBuffer(), disableFontFace: true }).promise, out = [];
    for (var n = 1; n <= doc.numPages; n++) {
      var c = await (await doc.getPage(n)).getTextContent(), por = {};
      c.items.forEach(function (i) { if (i.str && i.str.trim()) { var y = Math.round(i.transform[5] / 4); (por[y] = por[y] || []).push({ x: i.transform[4], s: i.str }); } });
      Object.keys(por).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) { out.push(por[y].sort(function (a, b) { return a.x - b.x; }).map(function (i) { return i.s; }).join(' ').replace(/\s+/g, ' ').trim()); });
    }
    await doc.destroy(); return out.filter(Boolean);
  }
  async function linhasPlanilha(arq) {
    if (/\.csv$/i.test(arq.name)) return (await arq.text()).split(/\r?\n/).filter(Boolean);
    if (!root.XLSX) await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
    var wb = root.XLSX.read(await arq.arrayBuffer(), { type: 'array', cellDates: true }), out = [];
    wb.SheetNames.forEach(function (sn) {
      root.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }).forEach(function (row) {
        var cel = row.map(function (v) { if (v instanceof Date) { var d = new Date(v.getTime() + 12 * 3600e3); return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); } return String(v == null ? '' : v).trim(); }).filter(Boolean);
        if (cel.length) out.push(cel.join(' | '));
      });
    });
    return out;
  }
  function extrair(linhas, anoPadrao) {
    var res = [], anterior = '';
    linhas.forEach(function (ln) {
      var p = parseDatas(ln, anoPadrao);
      if (!p) { if (ln.length > 3 && ln.length < 120) anterior = ln; return; }
      var nome = limparNome(ln, p.resto); if (nome.length < 3) nome = anterior; if (!nome) return;
      res.push({ nome: nome.slice(0, 120), ini: p.ini, fim: p.fim || '', janela: janelaProvavel(nome, p.ini, p.fim), ok: true });
      anterior = '';
    });
    return res;
  }
  /* ---------- importar a programação da própria seção, com os itens de progressão ----------
     Planilha com cabeçalho: Data, Até, Atividade, Itens, Quem, Período, Local, Descrição (só Data e Atividade são obrigatórias).
     A página da seção oferece window.secaoImportador = { blocos(), existentes(), aplicar(linhas) }. */
  var COLS = { data: ['data', 'inicio'], ate: ['ate', 'fim'], nome: ['atividade', 'nome'], itens: ['itens', 'item', 'item que completa', 'itens que completa'], quem: ['quem'], periodo: ['periodo', 'formato'], local: ['local'], desc: ['descricao', 'detalhes'] };
  function txtLimpo(x) { return String(x == null ? '' : x).replace(/[<>]/g, '').trim(); }
  async function tabelaPlanilha(arq) {
    if (!root.XLSX) await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
    var wb = root.XLSX.read(await arq.arrayBuffer(), { type: 'array', cellDates: true });
    return wb.SheetNames.map(function (sn) {
      return root.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }).map(function (row) {
        return row.map(function (c) { if (c instanceof Date) { var d = new Date(c.getTime() + 12 * 3600e3); return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); } return txtLimpo(c); });
      });
    });
  }
  function acharCabecalho(tab) {
    for (var i = 0; i < Math.min(tab.length, 15); i++) {
      var pos = {}; tab[i].forEach(function (c, k) { var n = norm(c).replace(/\s+/g, ' ').trim(); Object.keys(COLS).forEach(function (q) { if (pos[q] === undefined && COLS[q].indexOf(n) >= 0) pos[q] = k; }); });
      if (pos.data !== undefined && pos.nome !== undefined && pos.itens !== undefined) return { linha: i, pos: pos };
    }
    return null;
  }
  function palavras(t) { return norm(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (p) { return p && ['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'ao', 'com', 'bloco'].indexOf(p) < 0; }); }
  function acharBloco(nome, blocos) {
    var ps = palavras(nome); if (!ps.length) return null;
    var exato = blocos.filter(function (b) { return palavras(b.name).join(' ') === ps.join(' '); }); if (exato.length === 1) return exato[0];
    var ach = blocos.filter(function (b) { var bs = palavras(b.name); return ps.every(function (p) { return bs.some(function (q) { return q === p || (p.length >= 5 && (q.indexOf(p) === 0 || p.indexOf(q) === 0)); }); }); });
    return ach.length === 1 ? ach[0] : null;
  }
  // "Herança, variáveis 5 e 6 (fecha o bloco)" → ['heranca|v|v5', 'heranca|v|v6']. O que não der para entender volta em avisos.
  function lerItens(texto, blocos) {
    var out = { itens: [], avisos: [] };
    String(texto || '').replace(/\([^)]*\)/g, ' ').split(/[\n;|]+/).forEach(function (parte) {
      parte = parte.trim(); var n = norm(parte), m = /\b(fix|vari)/.exec(n); if (!m) return;
      var b = acharBloco(parte.slice(0, m.index), blocos);
      if (!b) { out.avisos.push('Bloco não reconhecido: “' + parte + '”'); return; }
      var rx = /\b(fix[a-z]*|vari[a-z]*)\s*((?:\d+|\s|,|e\b)+)/g, r, achou = false;
      while ((r = rx.exec(n))) {
        var fixa = r[1].charAt(0) === 'f', lista = (fixa ? b.fixed : b.variable) || [];
        (r[2].match(/\d+/g) || []).forEach(function (num) {
          achou = true; var a = lista[+num - 1];
          if (!a) { out.avisos.push(b.name + ' não tem ação ' + (fixa ? 'fixa ' : 'variável ') + num); return; }
          var id = b.id + '|' + (fixa ? 'f' : 'v') + '|' + a.id; if (out.itens.indexOf(id) < 0) out.itens.push(id);
        });
      }
      if (!achou) out.avisos.push('Faltou o número da ação: “' + parte + '”');
    });
    return out;
  }
  function rotuloItem(id, blocos) {
    var p = id.split('|'), b = blocos.filter(function (x) { return x.id === p[0]; })[0]; if (!b) return id;
    var l = (p[1] === 'f' ? b.fixed : b.variable) || [], k = l.map(function (a) { return a.id; }).indexOf(p[2]);
    return b.name + ' · ' + (p[1] === 'f' ? 'fixa ' : 'variável ') + (k + 1) + (l[k] ? ': ' + l[k].name : '');
  }
  function lerProgramacao(tab, cab, anoPadrao, api) {
    var blocos = api.blocos(), exist = api.existentes(), res = [], usados = {};
    tab.slice(cab.linha + 1).forEach(function (row) {
      function c(q) { return cab.pos[q] === undefined ? '' : String(row[cab.pos[q]] || '').trim(); }
      var nome = c('nome'), dt = parseDatas(c('data'), anoPadrao); if (!nome && !c('data')) return;
      var av = []; if (!dt) av.push('Data não reconhecida: “' + c('data') + '”');
      var at = c('ate') ? parseDatas(c('ate'), anoPadrao) : null, it = lerItens(c('itens'), blocos);
      var ini = dt ? dt.ini : '', fim = at ? at.ini : (dt && dt.fim) || '';
      var mesma = exist.filter(function (e) { return ini && e.ini === ini && !usados[e.id]; });
      var alvo = mesma.filter(function (e) { return norm(e.nome) === norm(nome); })[0] || mesma.filter(function (e) { return e.modelo; })[0] || null;
      if (alvo) usados[alvo.id] = true;
      res.push({ ok: !!(ini && nome), nome: nome.slice(0, 160), ini: ini, fim: fim > ini ? fim : '', itens: it.itens, avisos: av.concat(it.avisos), quem: c('quem'), periodo: c('periodo'), local: c('local'), desc: c('desc'), mesma: mesma, alvo: alvo ? alvo.id : '' });
    });
    return res;
  }
  // Ciclo: blocos trabalhados na programação e os que a descrição diz que serão fechados ("Fecha o bloco X")
  function sugerirCiclo(lista, api) {
    if (!api.ciclo) return [];
    var blocos = api.blocos();
    return api.ciclo().map(function (sem) {
      var info = {}, ordem = [];
      function reg(id) { if (!info[id]) { info[id] = { id: id, n: 0, fecha: '', tinha: false }; ordem.push(id); } return info[id]; }
      sem.blocos.forEach(function (id) { reg(id).tinha = true; });
      lista.filter(function (e) { return e.ini && api.semestreDe(e.ini) === sem.key; }).forEach(function (e) {
        var vistos = {}; e.itens.forEach(function (x) { var id = x.split('|')[0]; if (!vistos[id]) { vistos[id] = 1; reg(id).n++; } });
        var rx = /fechar?\s+o\s+bloco\s+([^.;\n]+)/gi, m; while ((m = rx.exec(e.desc))) { var b = acharBloco(m[1], blocos); if (b) reg(b.id).fecha = e.fim || e.ini; }
      });
      return { key: sem.key, titulo: sem.titulo, blocos: ordem.map(function (id) { var x = info[id]; x.nome = (blocos.filter(function (b) { return b.id === id; })[0] || {}).name || id; return x; }), usa: ordem.some(function (id) { return info[id].n || info[id].fecha; }) };
    }).filter(function (s) { return s.usa; });
  }
  function telaCiclo(sems) {
    return sems.map(function (s) {
      var fecham = s.blocos.filter(function (b) { return b.fecha; });
      return '<div class="v2c-imp" style="border-width:2px"><div style="font-size:14px;font-weight:800">🔄 Ciclo · ' + esc(s.titulo) + '</div>'
        + '<div style="margin:4px 0 6px">Blocos em foco. Os marcados contam na previsão de blocos concluídos de cada jovem, então marque só os que a tropa pretende fechar.</div>'
        + s.blocos.map(function (b) { return '<label class="v2c-ck"><input type="checkbox" data-ciclo="' + esc(s.key) + '" data-bloco="' + esc(b.id) + '"' + (b.tinha || b.fecha ? ' checked' : '') + '> <span>' + esc(b.nome) + ' <small style="opacity:.7">' + [b.n ? b.n + (b.n === 1 ? ' atividade' : ' atividades') : 'nenhuma atividade na planilha', b.fecha ? 'fecha em ' + dBR(b.fecha).slice(0, 5) : '', b.tinha ? 'já está no Ciclo' : ''].filter(Boolean).join(' · ') + '</small></span></label>'; }).join('')
        + (fecham.length ? '<div style="margin-top:8px;font-weight:800">Metas do semestre</div>' + fecham.map(function (b) { return '<label class="v2c-ck"><input type="checkbox" data-meta="' + esc(s.key) + '" data-bloco="' + esc(b.id) + '" checked> <span>Fechar o bloco ' + esc(b.nome) + ' até ' + dBR(b.fecha).slice(0, 5) + '</span></label>'; }).join('') : '') + '</div>';
    }).join('');
  }
  // só o que mudou na tela: blocos a pôr, blocos a tirar e metas
  function lerCiclo(sems) {
    return sems.map(function (s) {
      function marcado(tipo, id) { var el = document.querySelector('#v2cImpLista [data-' + tipo + '="' + s.key + '"][data-bloco="' + id + '"]'); return !!(el && el.checked); }
      return { key: s.key, por: s.blocos.filter(function (b) { return !b.tinha && marcado('ciclo', b.id); }).map(function (b) { return b.id; }), tirar: s.blocos.filter(function (b) { return b.tinha && !marcado('ciclo', b.id); }).map(function (b) { return b.id; }),
        metas: s.blocos.filter(function (b) { return b.fecha && marcado('meta', b.id); }).map(function (b) { return { inicio: 'Fechar o bloco ' + b.nome + ' até ', texto: 'Fechar o bloco ' + b.nome + ' até ' + dBR(b.fecha).slice(0, 5) }; }) };
    });
  }
  function telaProgramacao(lista, api) {
    var blocos = api.blocos(), comItem = lista.filter(function (e) { return e.itens.length; }).length, av = lista.filter(function (e) { return e.avisos.length; }).length;
    $('v2cImpMsg').innerHTML = '<b>' + lista.length + ' atividades da seção</b>, ' + comItem + ' com itens de progressão' + (av ? ' · ⚠️ ' + av + ' para conferir' : '') + '. Ao marcar presença, os itens contam para todos os presentes. Confira antes de adicionar.';
    cicloSec = sugerirCiclo(lista, api);
    $('v2cImpLista').innerHTML = telaCiclo(cicloSec) + lista.map(function (e, i) {
      return '<div class="v2c-imp"><label class="v2c-ck"><input type="checkbox" data-i="' + i + '" data-c="ok"' + (e.ok ? ' checked' : '') + '> <input type="text" aria-label="Nome" data-i="' + i + '" data-c="nome" value="' + esc(e.nome) + '"></label>'
        + '<div class="l"><input type="date" aria-label="Início" data-i="' + i + '" data-c="ini" value="' + e.ini + '"> até <input type="date" aria-label="Fim" data-i="' + i + '" data-c="fim" value="' + e.fim + '"></div>'
        + (e.itens.length ? '<ul style="margin:6px 0 0;padding-left:18px">' + e.itens.map(function (x) { return '<li>' + esc(rotuloItem(x, blocos)) + '</li>'; }).join('') + '</ul>' : '<div style="margin-top:6px;opacity:.7">Sem item de progressão</div>')
        + (e.quem || e.periodo ? '<div style="margin-top:4px">' + (e.quem ? '🎯 ' + esc(e.quem) : '') + (e.quem && e.periodo ? ' · ' : '') + (e.periodo ? '🕒 ' + esc(e.periodo) : '') + '</div>' : '')
        + e.avisos.map(function (a) { return '<div style="margin-top:4px;color:#b3261e;font-weight:700">⚠️ ' + esc(a) + '</div>'; }).join('')
        + (e.mesma.length ? '<label for="v2cAlvo' + i + '">Já existe atividade neste dia</label><select id="v2cAlvo' + i + '" data-i="' + i + '" data-c="alvo">' + e.mesma.map(function (m) { return '<option value="' + esc(m.id) + '"' + (e.alvo === m.id ? ' selected' : '') + '>Substituir: ' + esc(m.nome.slice(0, 70)) + '</option>'; }).join('') + '<option value=""' + (e.alvo ? '' : ' selected') + '>Manter e adicionar como nova</option></select>' : '') + '</div>';
    }).join('');
    $('v2cImpGo').style.display = '';
  }
  var pend = [], pendSec = null, cicloSec = [];
  function importar() {
    var api = cfg.secao && root.secaoImportador; pendSec = null;
    var anoAtual = new Date().getFullYear();
    overlay('<h3 style="margin:0 0 6px">📥 Importar calendário</h3><div style="font-size:12px;opacity:.75">Excel, CSV ou PDF do distrito, da região ou nacional. O arquivo é lido aqui e não fica guardado: você confere a lista antes de entrar no sistema.</div>'
      + '<label>Origem do calendário</label><select id="v2cImpO">' + (api ? '<option value="_secao">Programação da seção (com itens de progressão)</option>' : '') + '<option value="local">Local</option><option value="distrito" selected>Distrital</option><option value="regiao">Regional</option><option value="nacional">Nacional</option><option value="internacional">Internacional</option></select>'
      + '<label>Ano das datas sem ano</label><select id="v2cImpA">' + [anoAtual - 1, anoAtual, anoAtual + 1, anoAtual + 2].map(function (a) { return '<option' + (a === anoAtual ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select>'
      + '<label>' + (ehDir() ? 'Seções a que se relacionam' : 'Seção') + '</label>' + checksSecoes([], 'v2cImpS')
      + '<label>Arquivo</label><input type="file" id="v2cImpF" accept=".xlsx,.xls,.csv,application/pdf,.pdf"><div id="v2cImpMsg" style="font-size:12px;margin-top:8px"></div><div id="v2cImpLista"></div><div style="display:flex;gap:8px;margin-top:12px"><button class="v2c-bt p" id="v2cImpGo" style="display:none">Adicionar ao calendário</button><button class="v2c-bt" onclick="V2_CAL._fechar()">Fechar</button></div>');
    $('v2cImpF').onchange = async function () {
      var f = this.files[0]; if (!f) return; var msg = $('v2cImpMsg'); msg.textContent = 'Lendo o arquivo…';
      pend = []; pendSec = null; $('v2cImpLista').innerHTML = ''; $('v2cImpGo').style.display = 'none';
      try {
        var soSecao = $('v2cImpO').value === '_secao';
        if (api && /\.xlsx?$/i.test(f.name)) {
          var tabs = await tabelaPlanilha(f), itensCab = null, tb = null;
          tabs.some(function (t) { var k = acharCabecalho(t); if (k) { itensCab = k; tb = t; } return !!k; });
          if (itensCab) { $('v2cImpO').value = '_secao'; pendSec = lerProgramacao(tb, itensCab, +$('v2cImpA').value, api); if (!pendSec.length) { pendSec = null; msg.textContent = 'A planilha está sem atividades.'; return; } telaProgramacao(pendSec, api); return; }
        }
        if (soSecao) { msg.textContent = 'Para a programação da seção, use um Excel com as colunas Data, Atividade e Itens.'; return; }
        var linhas = /\.pdf$/i.test(f.name) || f.type === 'application/pdf' ? await linhasPdf(f) : await linhasPlanilha(f);
        pend = extrair(linhas, +$('v2cImpA').value);
        if (!pend.length) { msg.textContent = 'Não encontrei atividades com data neste arquivo. Se for PDF escaneado (imagem), peça a planilha ou cadastre à mão.'; $('v2cImpLista').innerHTML = ''; $('v2cImpGo').style.display = 'none'; return; }
        msg.textContent = pend.length + ' atividades encontradas. Confira, corrija e desmarque o que não serve.';
        $('v2cImpLista').innerHTML = pend.map(function (e, i) { return '<div class="v2c-imp"><label class="v2c-ck"><input type="checkbox" data-i="' + i + '" data-c="ok" checked> <input type="text" data-i="' + i + '" data-c="nome" value="' + esc(e.nome) + '"></label><div class="l"><input type="date" data-i="' + i + '" data-c="ini" value="' + e.ini + '"> até <input type="date" data-i="' + i + '" data-c="fim" value="' + e.fim + '"><label class="v2c-ck"><input type="checkbox" data-i="' + i + '" data-c="janela"' + (e.janela ? ' checked' : '') + '> janela de execução</label></div></div>'; }).join('');
        $('v2cImpGo').style.display = '';
      } catch (er) { msg.textContent = er.message || 'Não consegui ler o arquivo.'; }
    };
    // trocar a origem depois de ler o arquivo mudaria o destino dos dados: pede o arquivo de novo
    $('v2cImpO').onchange = function () { if (pendSec || (this.value === '_secao' && pend.length)) { pend = []; pendSec = null; $('v2cImpF').value = ''; $('v2cImpLista').innerHTML = ''; $('v2cImpGo').style.display = 'none'; $('v2cImpMsg').textContent = 'Escolha o arquivo de novo para esta origem.'; } };
    $('v2cImpGo').onclick = async function () {
      if (pendSec) {
        document.querySelectorAll('#v2cImpLista [data-i]').forEach(function (el) { var e = pendSec[+el.dataset.i], c = el.dataset.c; e[c] = el.type === 'checkbox' ? el.checked : txtLimpo(el.value); });
        var vai = pendSec.filter(function (e) { return e.ok && e.nome && e.ini; }), bt = this;
        if (!vai.length) { $('v2cImpMsg').textContent = 'Nada selecionado.'; return; }
        var alvos = vai.map(function (e) { return e.alvo; }).filter(Boolean);
        if (alvos.some(function (a, k) { return alvos.indexOf(a) !== k; })) { $('v2cImpMsg').textContent = 'Duas linhas estão substituindo a mesma atividade. Deixe uma delas como nova.'; return; }
        bt.disabled = true; $('v2cImpMsg').textContent = 'Salvando…';
        try { var fim = await api.aplicar(vai, lerCiclo(cicloSec)); if (fim === false) { bt.disabled = false; $('v2cImpMsg').textContent = 'Importação cancelada. Nada mudou.'; return; } pendSec = null; fechar(); mes = new Date(+vai[0].ini.slice(0, 4), +vai[0].ini.slice(5, 7) - 1, 1); desenhar(); }
        catch (er) { bt.disabled = false; $('v2cImpMsg').textContent = er.message || 'Não consegui salvar.'; }
        return;
      }
      var secs = lerChecks('v2cImpS'); if (!secs.length) { $('v2cImpMsg').textContent = 'Escolha ao menos uma seção.'; return; }
      document.querySelectorAll('#v2cImpLista [data-i]').forEach(function (el) { var e = pend[+el.dataset.i], c = el.dataset.c; e[c] = el.type === 'checkbox' ? el.checked : el.value; });
      var lote = {}, sess = sessao(), orig = $('v2cImpO').value, n = 0;
      pend.forEach(function (e) { if (!e.ok || !e.nome || !e.ini) return; lote['i' + Date.now().toString(36) + (n++) + Math.random().toString(36).slice(2, 4)] = { nome: e.nome, ini: e.ini, fim: e.fim && e.fim > e.ini ? e.fim : null, local: null, origem: orig, janela: !!e.janela, secoes: secs, criadoTropa: escolheSecoes() ? 'diretoria' : minhaSecao(), por: sess.nome || null }; });
      if (!n) { $('v2cImpMsg').textContent = 'Nada selecionado.'; return; }
      try { var r = await fetch(url('/grupoCal'), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lote) }); if (!r.ok) throw 0; Object.assign(eventos, lote); pend = []; fechar(); desenhar(); }
      catch (e) { $('v2cImpMsg').textContent = 'O banco não aceitou. O admin precisa publicar as regras novas do Firebase.'; }
    };
  }

  root.V2_CAL = {
    // o: { container, secao (null = Diretoria vê todas), podeImportar }
    montar: async function (o) { cfg = o; injetarCss(); document.body.classList.add('v2c-sem-lista'); ['cal-2s26', 'cal-1s27'].forEach(function (i) { var l = $(i), hd = l && l.previousElementSibling; if (hd && /cal-section-hdr/.test(hd.className)) hd.classList.add('v2c-oculto'); }); var h = new Date(); mes = new Date(h.getFullYear(), h.getMonth(), 1); $(o.container).innerHTML = '<div class="v2c">Carregando calendário…</div>'; await carregar(); desenhar(); },
    atualizar: async function () { if (!cfg) return; await carregar(); desenhar(); },
    // visão pública (pais, sem login): só leitura, sem datas de pessoas nem presença
    montarPublico: function (o) { o = o || {}; o.publico = true; return root.V2_CAL.montar(o); },
    _pk: function () { pickAberto = !pickAberto; pickAno = mes.getFullYear(); desenhar(); }, _pa: function (d) { pickAno += d; desenhar(); }, _pm: function (k) { mes = new Date(pickAno, k, 1); pickAberto = false; desenhar(); },
    _m: function (d) { pickAberto = false; if (d === 0) { var h = new Date(); mes = new Date(h.getFullYear(), h.getMonth(), 1); } else mes = new Date(mes.getFullYear(), mes.getMonth() + d, 1); desenhar(); },
    _ir: function (eid) {
      var el = eid ? document.getElementById('evcard-' + eid) : null;
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var o = el.style.outline; el.style.outline = '3px solid #f9a825'; el.style.outlineOffset = '2px';
      setTimeout(function () { el.style.outline = o; el.style.outlineOffset = ''; }, 2200);
    },
    _fs: function (sc) { filtroSec = sc; desenhar(); }, _redesenhar: function () { if (cfg && !cfg.secao) desenhar(); },
    _novo: function () { formulario(null); }, _ed: function (id) { var e = eventos[id]; if (e) { e.id = id; visiveis(); formulario(e); } }, _imp: importar, _fechar: fechar,
    _dia: function (di) {
      if (iso(mes).slice(0, 7) !== di.slice(0, 7)) { mes = new Date(+di.slice(0, 4), +di.slice(5, 7) - 1, 1); desenhar(); }
      var lista = $('v2cLista'); if (!lista) return;
      var achou = [];
      document.querySelectorAll('.v2c-it[data-ini]').forEach(function (el) {
        var sim = el.getAttribute('data-ini') <= di && el.getAttribute('data-fim') >= di;
        el.style.outline = sim ? '3px solid #f9a825' : ''; el.style.outlineOffset = sim ? '2px' : ''; if (sim) achou.push(el);
      });
      (achou[0] || lista).scrollIntoView({ behavior: 'smooth', block: achou[0] ? 'center' : 'start' });
      setTimeout(function () { achou.forEach(function (el) { el.style.outline = ''; el.style.outlineOffset = ''; }); }, 2600);
    },
    _abrir: abrirAtividade, _fecharCard: fecharCard,
    _novaSecao: novaSecao,
    abrirNaSecao: function (secao, container) { try { if (new URLSearchParams(location.search).get('view') === '1') return; } catch (e) {} if (cfg && cfg.container === container && cfg.secao === secao && $(container) && $(container).firstChild) return root.V2_CAL.atualizar(); return root.V2_CAL.montar({ container: container, secao: secao }); },
    _parse: parseDatas, _extrair: extrair, _itens: lerItens, rotuloItem: rotuloItem
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Transferência de jovens entre seções (Alcateia → Escoteira → Sênior → Clã).
   A seção de origem pede; o sistema (index.html) abre a seção de destino, entrega o jovem com a ficha (promessa, emergência, ficha médica)
   e só depois a origem tira o jovem da própria lista.
   ============================================================ */
(function (root) {
  if (typeof document === 'undefined') return;
  var NOMES = { alcateia: 'Alcateia', escoteira: 'Tropa Escoteira', senior: 'Tropa Sênior', cla: 'Clã Pioneiro' };
  var esperando = {};
  function url(p) { return root.urlComAuthFirebase(root.V2_CONFIG.DB_URL + p + '.json'); }
  async function ler(p) { try { var r = await fetch(url(p)); return r.ok ? await r.json() : null; } catch (e) { return null; } }
  root.addEventListener('message', function (ev) {
    var m = ev.data; if (!m || m.tipo !== 'v2-transferido' || !esperando[m.rid]) return;
    var w = esperando[m.rid]; delete esperando[m.rid]; w(m);
  });
  // origem: de, para, id (do jovem na origem), nome, nasc, aoConcluir (tira da lista)
  async function enviar(o) {
    var msg = 'Transferir ' + o.nome + ' para ' + NOMES[o.para] + '?\n\nO jovem sai de ' + NOMES[o.de] + ' e entra em ' + NOMES[o.para] + ' com a progressão zerada. Promessa, contato de emergência e ficha médica vão junto.';
    if (!confirm(msg)) return false;
    if (!root.parent || root.parent === root) { alert('Abra o sistema pelo menu principal para transferir.'); return false; }
    var pessoa = await ler('/pessoas/' + o.de + '/' + encodeURIComponent(o.id)), ficha = await ler('/fichasMed/' + o.de + '/' + encodeURIComponent(o.id));
    var rid = 'tr' + Date.now() + Math.random().toString(36).slice(2, 6);
    var resposta = await new Promise(function (ok) {
      esperando[rid] = ok; setTimeout(function () { if (esperando[rid]) { delete esperando[rid]; ok({ ok: false, erro: 'A seção de destino demorou para responder.' }); } }, 40000);
      root.parent.postMessage({ tipo: 'v2-transferir', rid: rid, de: o.de, para: o.para, nome: o.nome, nascimento: o.nasc || '', pessoa: pessoa, fichaMed: ficha }, '*');
    });
    if (!resposta.ok) { alert('Não foi possível transferir: ' + (resposta.erro || 'tente de novo.') + '\nNada foi alterado em ' + NOMES[o.de] + '.'); return false; }
    try { await o.aoConcluir(); } catch (e) { console.error(e); }
    try { await fetch(url('/pessoas/' + o.de + '/' + encodeURIComponent(o.id)), { method: 'DELETE' }); await fetch(url('/fichasMed/' + o.de + '/' + encodeURIComponent(o.id)), { method: 'DELETE' }); } catch (e) {}
    alert(o.nome + ' foi transferido(a) para ' + NOMES[o.para] + '. Confira na aba da seção.');
    return true;
  }
  // destino: copia a ficha para o novo id e avisa a origem (via shell)
  async function aoReceber(ev, secaoDestino, novoId) {
    var m = ev.data;
    try {
      if (m.pessoa && typeof m.pessoa === 'object') {
        var p = Object.assign({}, m.pessoa, { atualizadoEm: new Date().toISOString() });
        await fetch(url('/pessoas/' + secaoDestino + '/' + encodeURIComponent(novoId)), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
      }
      if (m.fichaMed) await fetch(url('/fichasMed/' + secaoDestino + '/' + encodeURIComponent(novoId)), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m.fichaMed) });
    } catch (e) {}
    try { (ev.source || root.parent).postMessage({ tipo: 'v2-recebido', rid: m.rid, ok: true }, '*'); } catch (e) {}
  }
  root.V2_TRANSFER = { enviar: enviar, aoReceber: aoReceber, NOMES: NOMES };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- 💬 Conversar: marcar itens de progressão para conversar com o jovem (ou com o assessorado) ---------- */
(function (root) {
  if (typeof document === 'undefined') return;
  var cfg = null, dados = {};
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function slug(k) { return String(k).replace(/[.#$\/\[\]\s]/g, '_'); }
  function caminho(yid, sl) { return cfg.base + (cfg.flat ? '' : '/' + encodeURIComponent(yid)) + (sl ? '/' + sl : ''); }
  function url(p) { return root.urlComAuthFirebase(root.V2_CONFIG.DB_URL + p + '.json'); }
  function css() {
    if (document.getElementById('v2cvCss')) return;
    var st = document.createElement('style'); st.id = 'v2cvCss';
    st.textContent = '.v2cv-b{border:1px solid var(--border,#ccc);background:transparent;color:inherit;border-radius:7px;padding:2px 7px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;opacity:.75;flex-shrink:0}.v2cv-b:hover{opacity:1}.v2cv-b.on{background:#f9a825;border-color:#e69100;color:#1a1a1a;opacity:1}'
      + '.v2cv-faixa{background:rgba(249,168,37,.18);border:1px solid #f9a825;border-radius:9px;padding:7px 9px;margin-bottom:8px;font-size:11.5px;line-height:1.45}.v2cv-faixa b{font-weight:800}.v2cv-faixa ul{margin:4px 0 6px;padding-left:16px}.v2cv-faixa button{border:0;background:#1b6e3a;color:#fff;border-radius:7px;padding:5px 10px;font-weight:700;font-size:11px;cursor:pointer}'
      + '.v2cv-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100050;display:flex;align-items:center;justify-content:center;padding:12px}.v2cv-box{background:var(--card,#fff);color:var(--text,#1a1a1a);border-radius:8px;padding:16px;width:100%;max-width:520px;max-height:90vh;overflow:auto;box-sizing:border-box}'
      + '.v2cv-it{border:1px solid var(--border,#ddd);border-radius:10px;padding:10px;margin-top:8px}.v2cv-it .t{font-weight:700;font-size:13px;margin-bottom:6px}.v2cv-it .bs{display:flex;gap:6px;flex-wrap:wrap}.v2cv-it button{border:1px solid var(--border,#ccc);background:transparent;color:inherit;border-radius:8px;padding:7px 10px;font-weight:700;font-size:12px;cursor:pointer}.v2cv-it button.ok{background:#1b6e3a;color:#fff;border-color:#1b6e3a}';
    document.head.appendChild(st);
  }
  function jaPronto() { try { return typeof root.__store === 'undefined' || (root.__store && root.__store.carregado === true); } catch (e) { return true; } }
  async function carregar() {
    try {
      var r = await fetch(url(cfg.base)); var d = await r.json();
      d = d && !d.error ? d : {};
      dados = cfg.flat ? { _: d } : d;
    } catch (e) { dados = {}; }
    if (cfg.aoMudar) cfg.aoMudar();
  }
  function lista(yid) { var o = (dados[cfg.flat ? '_' : yid]) || {}; return Object.keys(o).map(function (k) { return o[k]; }).filter(function (x) { return x && x.k; }); }
  function marcado(yid, k) { var o = dados[cfg.flat ? '_' : yid] || {}; return !!o[slug(k)]; }
  function aviso(m) { try { if (cfg.aviso) cfg.aviso(m); else alert(m); } catch (e) {} }
  async function gravar(yid, k, nome, ligar) {
    var y = cfg.flat ? '_' : yid, sl = slug(k);
    dados[y] = dados[y] || {};
    var antes = dados[y][sl];
    if (ligar) dados[y][sl] = { k: k, nome: nome || '', em: new Date().toISOString().slice(0, 10) }; else delete dados[y][sl];
    if (cfg.aoMudar) cfg.aoMudar();
    try {
      var r = await fetch(url(caminho(yid, sl)), ligar ? { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados[y][sl]) } : { method: 'DELETE' });
      if (!r.ok) throw 0;
      return true;
    } catch (e) {
      if (antes) dados[y][sl] = antes; else delete dados[y][sl];
      if (cfg.aoMudar) cfg.aoMudar();
      aviso('Não consegui salvar. O banco não aceitou: o admin precisa publicar as regras novas do Firebase.');
      return false;
    }
  }
  function d(x) { return decodeURIComponent(x); }
  function rot(x) { return x.k === '_geral' ? 'Assunto: ' + (x.nome || 'conversar') : (x.nome || x.k); }
  function perguntar(y) {
    var old = document.getElementById('v2cvOv'); if (old) old.remove();
    var ov = document.createElement('div'); ov.className = 'v2cv-ov'; ov.id = 'v2cvOv';
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    ov.innerHTML = '<div class="v2cv-box"><div style="font-size:16px;font-weight:800">💬 Conversar com o jovem</div><div style="font-size:12px;opacity:.75;margin:4px 0 8px">Tem algum assunto para conversar? (opcional)</div>'
      + '<textarea id="v2cvTx" rows="3" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid var(--border,#ccc);border-radius:8px;font:inherit;font-size:14px;background:var(--card,#fff);color:inherit" placeholder="Ex.: faltou duas atividades, dúvida sobre o acampamento…"></textarea>'
      + '<div style="display:flex;gap:8px;margin-top:12px"><button class="v2cv-b" id="v2cvNo" style="padding:9px 14px;font-size:13px">Cancelar</button><button id="v2cvOk" style="border:0;background:#1b6e3a;color:#fff;border-radius:8px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer;flex:1">Marcar para conversar</button></div></div>';
    document.body.appendChild(ov);
    var tx = ov.querySelector('#v2cvTx'); tx.focus();
    ov.querySelector('#v2cvNo').onclick = function () { ov.remove(); };
    ov.querySelector('#v2cvOk').onclick = async function () { var t = tx.value.trim(); ov.remove(); await gravar(y, '_geral', t || 'Sem assunto definido', true); };
  }
  root.V2_CONV = {
    // o: { base:'/conversar/escoteira', flat:false, concluir:function(yid,k,nome), aoMudar:function(), aviso:function(m), pode:function() }
    init: function (o) {
      cfg = o; css();
      var t0 = Date.now();
      (function tentar() { if (jaPronto() || Date.now() - t0 > 30000) carregar(); else setTimeout(tentar, 500); })();
    },
    recarregar: function () { if (cfg) return carregar(); },
    marcado: marcado, lista: lista,
    btn: function (yid, k, nome, comRotulo) {
      if (!cfg) return '';
      var on = marcado(yid, k);
      return '<button type="button" class="v2cv-b' + (on ? ' on' : '') + '" title="' + (on ? 'Marcado para conversar. Toque para desmarcar' : 'Marcar para conversar sobre este item') + '" onclick="event.stopPropagation();V2_CONV._alt(\'' + encodeURIComponent(yid) + '\',\'' + encodeURIComponent(k) + '\',\'' + encodeURIComponent(nome || '') + '\')">💬' + (comRotulo ? ' Conversar' : '') + '</button>';
    },
    faixa: function (yid) {
      if (!cfg) return '';
      var l = lista(yid); if (!l.length) return '';
      return '<div class="v2cv-faixa" onclick="event.stopPropagation()"><b>💬 Conversar na próxima atividade</b> · ' + l.length + (l.length === 1 ? ' item' : ' itens') + '<ul>' + l.slice(0, 4).map(function (x) { return '<li>' + esc(rot(x)) + '</li>'; }).join('') + (l.length > 4 ? '<li>+ ' + (l.length - 4) + '…</li>' : '') + '</ul>' + (cfg.somenteVer && cfg.somenteVer() ? '<i>Seu APF marcou estes itens para conversar com você.</i>' : '<button type="button" onclick="V2_CONV.resolver(\'' + encodeURIComponent(yid) + '\')">Marcar como conversado</button>') + '</div>';
    },
    cardBtn: function (yid) {
      if (!cfg) return '';
      var tem = lista(yid).length > 0;
      return '<button type="button" class="btn-ic" onclick="event.stopPropagation();V2_CONV._card(\'' + encodeURIComponent(yid) + '\')" title="' + (tem ? 'Já conversei: ver o que foi marcado' : 'Marcar para conversar na próxima atividade') + '">' + (tem ? '✅ Já conversei' : '💬 Conversar') + '</button>';
    },
    _card: function (y) { y = d(y); if (lista(y).length) root.V2_CONV.resolver(encodeURIComponent(y)); else perguntar(y); },
    todas: async function (secoes) {
      var out = {};
      for (var i = 0; i < secoes.length; i++) { try { var r = await fetch(root.urlComAuthFirebase(root.V2_CONFIG.DB_URL + '/conversar/' + secoes[i] + '.json')); var x = await r.json(); out[secoes[i]] = x && !x.error ? x : {}; } catch (e) { out[secoes[i]] = {}; } }
      return out;
    },
    motivos: function (itensDoJovem) { return Object.keys(itensDoJovem || {}).map(function (k) { return itensDoJovem[k]; }).filter(function (x) { return x && x.k; }).map(rot); },
    _alt: function (y, k, n) { y = d(y); k = d(k); n = d(n); gravar(y, k, n, !marcado(y, k)); },
    resolver: function (y) {
      y = d(y);
      var old = document.getElementById('v2cvOv'); if (old) old.remove();
      var ov = document.createElement('div'); ov.className = 'v2cv-ov'; ov.id = 'v2cvOv';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
      document.body.appendChild(ov);
      function desenhar() {
        var l = lista(y);
        if (!l.length) { ov.remove(); return; }
        ov.innerHTML = '<div class="v2cv-box"><div style="font-size:16px;font-weight:800">💬 Conversa feita</div><div style="font-size:12px;opacity:.75;margin-top:4px">Para cada item: ele foi concluído?</div>'
          + l.map(function (x, i) { return '<div class="v2cv-it"><div class="t">' + esc(rot(x)) + '</div><div class="bs">' + (x.k === '_geral' ? '<button class="ok" data-i="' + i + '" data-a="n">✅ Conversado</button>' : '<button class="ok" data-i="' + i + '" data-a="c">✅ Foi concluído</button><button data-i="' + i + '" data-a="n">⏳ Ainda não</button>') + '<button data-i="' + i + '" data-a="m">💬 Manter para conversar</button></div></div>'; }).join('')
          + '<div style="margin-top:12px"><button class="v2cv-b" id="v2cvMais" style="padding:8px 14px;font-size:13px;margin-right:6px">➕ Novo assunto</button><button class="v2cv-b" id="v2cvFecha" style="padding:8px 14px;font-size:13px">Fechar</button></div></div>';
        ov.querySelector('#v2cvFecha').onclick = function () { ov.remove(); };
        ov.querySelector('#v2cvMais').onclick = function () { perguntar(y); };
        ov.querySelectorAll('button[data-a]').forEach(function (b) {
          b.onclick = async function () {
            var x = l[+b.getAttribute('data-i')], a = b.getAttribute('data-a');
            if (a === 'm') { b.parentNode.parentNode.remove(); return; }
            b.disabled = true;
            if (a === 'c' && cfg.concluir) { try { await cfg.concluir(y, x.k, x.nome); } catch (e) {} }
            await gravar(y, x.k, x.nome, false);
            desenhar();
          };
        });
      }
      desenhar();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- formulário de atividade em pop-up (ao editar uma atividade do calendário) ---------- */
(function (root) {
  if (typeof document === 'undefined') return;
  var atual = null;
  function css() {
    if (document.getElementById('v2popCss')) return;
    var st = document.createElement('style'); st.id = 'v2popCss';
    st.textContent = '#v2PopBk{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100020}.v2-popup{position:fixed!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%)!important;width:min(580px,94vw)!important;max-height:90vh!important;overflow:auto!important;z-index:100030!important;margin:0!important;box-shadow:0 12px 40px rgba(0,0,0,.45)!important}.v2-popup > .cabecalho-secao{display:none!important}.v2-popup-ttl{padding:14px 14px 4px;font-size:15px;font-weight:800}';
    document.head.appendChild(st);
  }
  root.V2_POPUP = {
    // headerId: id do cabeçalho do formulário "Adicionar atividade"; aoFechar: função que cancela a edição
    abrir: function (headerId, aoFechar, botoes) {
      css(); this.fechar(); if (root.V2_CAL && root.V2_CAL._fecharCard) root.V2_CAL._fecharCard();
      var h = document.getElementById(headerId); if (!h || !h.parentElement) return;
      var box = h.parentElement; atual = box;
      var bk = document.createElement('div'); bk.id = 'v2PopBk'; bk.onclick = function () { if (aoFechar) aoFechar(); else root.V2_POPUP.fechar(); };
      document.body.appendChild(bk);
      var t = document.createElement('div'); t.className = 'v2-popup-ttl'; t.id = 'v2PopTtl'; t.textContent = '✏️ Editar atividade';
      box.insertBefore(t, box.firstChild); box.classList.add('v2-popup');
      // salvar/cancelar ficam sempre visíveis embaixo
      var bs = (botoes || []).map(function (id) { return document.getElementById(id); }).filter(Boolean);
      if (bs.length) {
        var foot = document.createElement('div'); foot.className = 'v2-popup-foot'; foot.id = 'v2PopFoot';
        foot._orig = bs.map(function (b) { return { b: b, pai: b.parentNode, prox: b.nextSibling }; });
        bs.forEach(function (b) { foot.appendChild(b); });
        var corpo = bs[0] && foot._orig[0].pai; (corpo || box).appendChild(foot);
      }
    },
    fechar: function () {
      var bk = document.getElementById('v2PopBk'); if (bk) bk.remove();
      var t = document.getElementById('v2PopTtl'); if (t) t.remove();
      var foot = document.getElementById('v2PopFoot');
      if (foot) { (foot._orig || []).forEach(function (o) { if (o.pai) o.pai.appendChild(o.b); }); foot.remove(); }
      if (atual) { atual.classList.remove('v2-popup'); atual = null; }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- seções recolhíveis (como a Tropa Escoteira): o título vira um botão que recolhe/expande o conteúdo ---------- */
(function (root) {
  if (typeof document === 'undefined') return;
  root.V2_COLAPSO = {
    // pag: nome da seção (guarda o estado); itens: [{ titulo: id do título, corpos: [ids], chave }]
    aplicar: function (pag, itens) {
      itens.forEach(function (it) {
        var t = document.getElementById(it.titulo); if (!t || t.getAttribute('data-colapso')) return;
        t.setAttribute('data-colapso', '1');
        var chave = 'colapso_' + pag + '_' + it.chave, aberto = true;
        try { aberto = localStorage.getItem(chave) !== '0'; } catch (e) {}
        var txt = t.textContent;
        t.innerHTML = '<span>' + txt.replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }) + '</span><span class="v2col-chev" style="transition:transform .2s">▾</span>';
        t.style.cssText += ';display:flex;justify-content:space-between;align-items:center;cursor:pointer;background:var(--card,#fff);border-radius:12px;padding:14px;box-shadow:var(--shadow,0 1px 4px rgba(0,0,0,.1));user-select:none';
        function aplicar() {
          it.corpos.forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = aberto ? '' : 'none'; });
          t.querySelector('.v2col-chev').style.transform = aberto ? 'rotate(180deg)' : 'rotate(0deg)';
        }
        t.onclick = function () { aberto = !aberto; try { localStorage.setItem(chave, aberto ? '1' : '0'); } catch (e) {} aplicar(); };
        aplicar();
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- pop-ups: sempre no centro, cantos de 8px, botões de salvar/cancelar fixos embaixo ---------- */
(function () {
  if (typeof document === 'undefined' || !document.head || document.getElementById('v2PopGlobal')) return;
  var st = document.createElement('style'); st.id = 'v2PopGlobal';
  st.textContent = '*:has(>#cabecalhoAddEvento):not(.v2-popup),*:has(>#cabecalhoAddEventoSr):not(.v2-popup){display:none!important}.modal-ov{}' + '.modal-ov,.obs-modal-ov,.lis-modal-ov{align-items:center!important;padding:12px!important;box-sizing:border-box}'
    + '.modal-box,.obs-modal-box,.lis-modal-box,.almo-cat-box,.fin-md,.v2p-box,.v2c-box,.v2cv-box,.v2-popup,.modal-secao-box{border-radius:8px!important}'
    + '.modal-box,.obs-modal-box,.lis-modal-box{margin:0!important;max-height:88vh!important}'
    + '.v2p-box>.v2p-pe:last-child{position:static!important;margin:0!important;padding:10px 16px!important;flex:none}.v2p-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100030;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}'
    + '.fin-md>div:last-child:has(button),.v2p-box>div:last-child:has(button),.v2c-box>div:last-child:has(button),.v2cv-box>div:last-child:has(button),.almo-cat-box>.almo-cat-acoes{position:sticky;bottom:-16px;background:var(--card,#fff);padding:10px 0 16px;margin-bottom:-16px!important;z-index:3;border-top:1px solid rgba(128,128,128,.25)}'
    + '.v2-popup-foot{position:sticky;bottom:-14px;background:var(--card,#fff);padding:10px 14px 14px;margin:0 -14px -14px;display:flex;flex-direction:column;gap:8px;z-index:3;border-top:1px solid rgba(128,128,128,.25)}';
  document.head.appendChild(st);
})();

/* ============================================================
   Pontuação das patrulhas — critérios definidos pela chefia, lançamentos por atividade e tabela com todas as patrulhas lado a lado.
   Dados (guardados junto com o resto da seção): { crit: [{id, nome, pts, desc}], lanc: [{id, pat, crit, pts, data, obs}] }
   ============================================================ */
(function (root) {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
  function fmt(n) { n = Math.round(n * 100) / 100; return (n > 0 ? '+' : '') + String(n).replace('.', ','); }
  function fmtTot(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
  function dBR(i) { return i ? i.slice(8, 10) + '/' + i.slice(5, 7) + '/' + i.slice(0, 4) : ''; }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function estilo() {
    if (document.getElementById('v2ptCss')) return;
    var s = document.createElement('style'); s.id = 'v2ptCss';
    s.textContent = '.v2pt{padding:4px 0 90px}.v2pt h2{margin:0 0 6px;font-size:18px}.v2pt h3{margin:22px 0 8px;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
      + '.v2pt-leg{background:rgba(255,193,7,.14);border:1px solid rgba(255,193,7,.5);border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.55}.v2pt-leg b{font-weight:800}'
      + '.v2pt-leg ol{margin:6px 0 0;padding-left:18px}.v2pt-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:10px 0}.v2pt-bar label{font-size:11px;font-weight:700;text-transform:uppercase;opacity:.7;display:block;margin-bottom:3px}'
      + '.v2pt-bar input{padding:8px;border:1px solid var(--border,#ccc);border-radius:8px;font:inherit;font-size:13px;background:var(--card,#fff);color:inherit}'
      + '.v2pt-bt{padding:9px 13px;border:1px solid var(--border,#ccc);border-radius:8px;background:var(--card,#fff);color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.v2pt-bt.p{background:#1b6b3a;color:#fff;border-color:#1b6b3a}'
      + '.v2pt-sc{overflow-x:auto;border:1px solid var(--border,#ddd);border-radius:10px;background:var(--card,#fff)}.v2pt table{border-collapse:collapse;width:100%;font-size:13px}'
      + '.v2pt th,.v2pt td{padding:8px 10px;border-bottom:1px solid var(--border,#e5e5e5);text-align:center;white-space:nowrap}.v2pt th{font-size:11px;text-transform:uppercase;letter-spacing:.3px;background:rgba(128,128,128,.1);vertical-align:bottom}'
      + '.v2pt th small{display:block;font-weight:600;opacity:.7;text-transform:none;letter-spacing:0}.v2pt td.n,.v2pt th.n{text-align:left;position:sticky;left:0;background:var(--card,#fff);z-index:1;min-width:130px}.v2pt th.n{background:#eee}'
      + '.v2pt td.t{font-weight:800;font-size:14px}.v2pt td.pos{opacity:.7;font-weight:700}.v2pt .neg{color:#b3261e}.v2pt .zero{opacity:.35}.v2pt tr.top td{background:rgba(255,193,7,.1)}.v2pt tr.top td.n{background:#fdf6e0}'
      + '.v2pt-pt th,.v2pt-pt td{min-width:128px;white-space:normal}.v2pt-pt td.n,.v2pt-pt th.n{min-width:120px;max-width:140px;text-align:left}.v2pt-sub td{background:rgba(128,128,128,.14);font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;text-align:left!important;position:static!important}.v2pt-tot td{background:rgba(27,107,58,.1)}.v2pt-tot td.n{background:#e6f1ea}.v2pt-mm{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:3px 0;border-bottom:1px dashed rgba(128,128,128,.3)}.v2pt-mm b{white-space:nowrap}.v2pt-av{border:1px solid var(--border,#ddd);border-radius:12px;padding:12px;background:var(--card,#fff)}.v2pt-avh{display:flex;gap:10px;flex-wrap:wrap}.v2pt-st{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border,#e5e5e5)}.v2pt-st .d{font-size:12px;opacity:.7;margin-top:1px}.v2pt-stp{display:flex;align-items:center;justify-content:center;gap:6px}.v2pt-stp b.pad{opacity:.45;font-weight:600}.v2pt-stp b.neg{color:#b3261e}.v2pt small.ac{display:block;margin-top:3px;font-size:10.5px;opacity:.6}.v2pt-stp b{min-width:26px;text-align:center;font-size:15px}.v2pt-stp .v2pt-bt{width:30px;padding:6px 0;text-align:center}.v2pt-sub2{margin:10px 0 2px;font-size:13px}.v2pt-sub2 .neg{color:#b3261e}.v2pt-add{display:flex;gap:8px;margin-top:12px}.v2pt-add input{flex:1;min-width:0;padding:9px 11px;border:1px solid var(--border,#ccc);border-radius:8px;font:inherit;font-size:14px;background:var(--card,#fff);color:inherit}.v2pt-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}'
      + '.v2pt-cr{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border,#ddd);border-radius:10px;margin-bottom:6px;background:var(--card,#fff)}.v2pt-cr .pts{font-weight:800;font-size:15px;min-width:54px;text-align:center;border-radius:8px;padding:4px 6px;background:rgba(27,107,58,.14);color:#1b6b3a}'
      + '.v2pt-cr .pts.neg{background:rgba(179,38,30,.12);color:#b3261e}.v2pt-cr .d{font-size:12px;opacity:.75;margin-top:2px}.v2pt-hi{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border,#e5e5e5);font-size:13px}.v2pt-hi .pts{font-weight:800;min-width:46px}'
      + '.v2pt-vz{opacity:.7;font-size:13px;padding:8px 0}.v2pt-mf{margin-bottom:10px}.v2pt-mf label{display:block;font-size:11px;font-weight:700;text-transform:uppercase;opacity:.75;margin-bottom:4px}'
      + '.v2pt-mf input,.v2pt-mf select,.v2pt-mf textarea{display:block;width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--border,#ccc);border-radius:8px;font:inherit;font-size:14px;background:var(--card,#fff);color:inherit}.v2pt-mf .mini{font-size:11px;opacity:.7;margin-top:3px}';
    document.head.appendChild(s);
  }
  function janela(titulo, corpo, okTxt, aoOk) {
    var ov = document.createElement('div'); ov.className = 'v2p-ov';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100040;display:flex;align-items:center;justify-content:center;padding:14px';
    ov.innerHTML = '<div style="background:var(--card,#fff);color:var(--text,inherit);border-radius:8px;width:min(480px,100%);max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.45)">'
      + '<div style="padding:14px 16px 6px;font-size:16px;font-weight:800">' + titulo + '</div><div id="v2ptCorpo" style="padding:6px 16px;overflow:auto;flex:1">' + corpo + '</div>'
      + '<div id="v2ptErro" style="display:none;color:#b3261e;font-size:12.5px;padding:0 16px 6px"></div>'
      + '<div style="padding:10px 16px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:8px"><button type="button" class="v2pt-bt" id="v2ptNao" style="flex:1">Cancelar</button><button type="button" class="v2pt-bt p" id="v2ptSim" style="flex:1">' + okTxt + '</button></div></div>';
    document.body.appendChild(ov);
    function fecha() { ov.remove(); }
    document.getElementById('v2ptNao').onclick = fecha;
    document.getElementById('v2ptSim').onclick = function () {
      var er = document.getElementById('v2ptErro'); er.style.display = 'none';
      var msg = aoOk(ov); if (msg) { er.textContent = msg; er.style.display = ''; return; } fecha();
    };
    return ov;
  }

  // c: { patrulhas: () => [{id,nome,cor,icone}], dados: () => {crit,lanc}, salvar: () => void, podeEditar: bool }
  function montar(host, c) {
    estilo();
    var ini = '', fim = '', verTodos = false, sel = { atv: null, pat: null, data: '' };
    function baseDe(id) { var k = D().crit.filter(function (x) { return x.id === id; })[0]; return k ? num(k.pts) : null; }
    // lançamentos novos guardam a quantidade (vezes) e valem quantidade x pontos-base do critério; os antigos valem o que foi gravado
    function ptsOf(l) { var b = l.qtd != null ? baseDe(l.crit) : null; return b !== null ? l.qtd * b : num(l.pts); }
    function atividades() { var hj = hoje(), l = []; try { l = (c.atividades ? c.atividades() : []) || []; } catch (e) {} return l.filter(function (a) { return a && a.id && a.ini; }).sort(function (a, b) { return (b.ini > hj ? 1 : 0) - (a.ini > hj ? 1 : 0) || (b.ini < a.ini ? -1 : b.ini > a.ini ? 1 : 0); }); }
    function D() { var d = c.dados(); if (!Array.isArray(d.crit)) d.crit = []; if (!Array.isArray(d.lanc)) d.lanc = []; return d; }
    function pats() { return (c.patrulhas() || []).filter(function (p) { return p && p.id; }); }
    function noPeriodo(l) { return (!ini || l.data >= ini) && (!fim || l.data <= fim); }
    function desenhar() {
      var d = D(), ps = pats(), crit = d.crit, ed = c.podeEditar !== false;
      var ls = d.lanc.filter(noPeriodo);
      var critIds = {}; crit.forEach(function (k) { critIds[k.id] = 1; });
      var orfaos = ls.some(function (l) { return !critIds[l.crit]; });
      var linhas = ps.map(function (p) {
        var por = {}, tot = 0, mem = (c.membros ? c.membros(p.id) : []) || [];
        ls.forEach(function (l) { if (l.pat !== p.id) return; var k = critIds[l.crit] ? l.crit : '_o'; por[k] = (por[k] || 0) + ptsOf(l); tot += ptsOf(l); });
        return { p: p, por: por, tot: tot, mem: mem };
      });
      // as colunas ficam sempre na mesma ordem (não pulam ao ajustar); a posição vem do total acumulado
      linhas.forEach(function (r) { r.pos = 1 + linhas.filter(function (o) { return o.tot > r.tot; }).length; });
      var h = '<div class="v2pt"><h2>🏅 Pontuação das patrulhas <small style="font-size:10px;font-weight:600;opacity:.5">versão tabela − + · 16/11 19h</small></h2>'
        + '<div class="v2pt-leg"><b>Como funciona</b><ol><li><b>Critérios:</b> a chefia define o que dá ponto e quanto cada coisa vale (por exemplo, “Uniforme completo = +5”; valores negativos descontam).</li>'
        + '<li><b>Avaliação:</b> escolha a atividade do calendário. Na tabela, cada patrulha começa com o valor padrão do critério; use − e + para ajustar a pontuação dela naquela atividade.</li>'
        + '<li><b>Acumulado:</b> a última linha soma todas as atividades e mostra a posição de cada patrulha.</li></ol></div>';
      // tabela geral: colunas = patrulhas, linhas = critérios; cada célula tem − valor + (começa no valor padrão do critério)
      var atvs = atividades();
      if (sel.atv === null) { var hj0 = hoje(), pass = atvs.filter(function (a) { return String(a.ini).slice(0, 10) < hj0; })[0] || atvs.filter(function (a) { return String(a.ini).slice(0, 10) <= hj0; })[0]; sel.atv = (pass || atvs[0] || { id: '*' }).id; }
      if (!sel.data) sel.data = hoje();
      var atvAtual = atvs.filter(function (a) { return a.id === sel.atv; })[0];
      var chave = sel.atv === '*' ? 'd' + sel.data : String(sel.atv);
      var nomeAtv = sel.atv === '*' ? 'Atividade em ' + dBR(sel.data) : (atvAtual ? atvAtual.nome : '—');
      function lancDe(pid, cid) { return d.lanc.filter(function (x) { return x.atv === chave && x.pat === pid && x.crit === cid && x.qtd == null; })[0]; }
      h += '<h3>📊 Pontuação das patrulhas por atividade</h3><div class="v2pt-avh">'
        + '<div class="v2pt-mf" style="flex:2;min-width:190px"><label>Atividade (do calendário)</label><select id="v2ptAa">' + atvs.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === sel.atv ? ' selected' : '') + '>' + esc(a.nome) + ' — ' + esc(dBR(String(a.ini).slice(0, 10)).slice(0, 5)) + '</option>'; }).join('') + '<option value="*"' + (sel.atv === '*' ? ' selected' : '') + '>Outra data…</option></select></div>'
        + (sel.atv === '*' ? '<div class="v2pt-mf" style="flex:1;min-width:130px"><label>Data</label><input type="date" id="v2ptAd" value="' + esc(sel.data) + '"></div>' : '') + '</div>'
        + '<div class="v2pt-bar"><div><label>Acumulado de</label><input type="date" id="v2ptIni" value="' + esc(ini) + '"></div><div><label>até</label><input type="date" id="v2ptFim" value="' + esc(fim) + '"></div>'
        + '<button type="button" class="v2pt-bt" id="v2ptLimpa">Todo o período</button>' + (ed && ps.length && crit.length ? '<button type="button" class="v2pt-bt" id="v2ptPad" style="margin-left:auto">Lançar valores padrão</button><button type="button" class="v2pt-bt" id="v2ptZera">Limpar atividade</button>' : '') + '</div>';
      if (!ps.length) h += '<div class="v2pt-vz">Nenhuma patrulha cadastrada. Crie as patrulhas na aba de jovens para pontuar.</div>';
      else {
        var nc = linhas.length + 1;
        linhas.forEach(function (r) { r.mem = ((c.membros ? c.membros(r.p.id, sel.atv === '*' ? null : String(sel.atv)) : []) || []); });
        var totAtv = {}; linhas.forEach(function (r) { totAtv[r.p.id] = 0; crit.forEach(function (k) { var l = lancDe(r.p.id, k.id); if (l) totAtv[r.p.id] += num(l.pts); }); });
        h += '<div class="v2pt-sc"><table class="v2pt-pt"><thead><tr><th class="n"></th>'
          + linhas.map(function (r) { return '<th style="border-top:4px solid ' + esc(r.p.cor || '#888') + '"><div style="font-size:15px;text-transform:none;letter-spacing:0">' + esc((r.p.icone || '') + ' ' + r.p.nome) + '</div></th>'; }).join('') + '</tr></thead><tbody>'
          + '<tr><td class="n"><b>Posição</b><small style="display:block;opacity:.65">pelo acumulado</small></td>' + linhas.map(function (r) { return '<td class="pos" style="font-size:16px">' + (r.tot > 0 && r.pos <= 3 ? ['🥇', '🥈', '🥉'][r.pos - 1] : r.pos + 'º') + '</td>'; }).join('') + '</tr>'
          + '<tr><td class="n"><b>Membros</b></td>' + linhas.map(function (r) { return '<td>' + r.mem.length + '</td>'; }).join('') + '</tr>'
          + '<tr class="v2pt-sub"><td colspan="' + nc + '">Pontos em: ' + esc(nomeAtv) + '</td></tr>'
          + crit.map(function (k) {
            var base = num(k.pts);
            return '<tr><td class="n">' + esc(k.nome) + '<small style="display:block;opacity:.65">padrão ' + esc(fmt(base)) + '</small></td>'
              + linhas.map(function (r) {
                var l = lancDe(r.p.id, k.id), v = l ? num(l.pts) : base;
                return '<td><div class="v2pt-stp"><button type="button" class="v2pt-bt" data-c="' + esc(r.p.id + '|' + k.id + '|-1') + '">−</button><b class="' + (l ? '' : 'pad') + (v < 0 ? ' neg' : '') + '" title="' + (l ? 'lançado' : 'valor padrão, ainda não lançado') + '">' + fmtTot(v) + '</b><button type="button" class="v2pt-bt" data-c="' + esc(r.p.id + '|' + k.id + '|1') + '">+</button></div></td>';
              }).join('') + '</tr>';
          }).join('')
          + (orfaos ? '<tr><td class="n">Outros<small style="display:block;opacity:.65">critério removido</small></td>' + linhas.map(function (r) { return '<td>' + (r.por._o ? fmtTot(r.por._o) : '–') + '</td>'; }).join('') + '</tr>' : '')
          + '<tr class="v2pt-tot"><td class="n"><b>Total da atividade</b></td>' + linhas.map(function (r) { return '<td class="t">' + fmtTot(totAtv[r.p.id]) + '</td>'; }).join('') + '</tr>'
          + '<tr class="v2pt-tot"><td class="n"><b>TOTAL ACUMULADO</b></td>' + linhas.map(function (r) { return '<td class="t">' + fmtTot(r.tot) + '</td>'; }).join('') + '</tr>'
          + '<tr class="v2pt-sub"><td colspan="' + nc + '">Presença dos membros em: ' + esc(nomeAtv) + '</td></tr>'
          + '<tr><td class="n"><b>Presentes na atividade</b></td>' + linhas.map(function (r) {
            var reg = r.mem.filter(function (m) { return m.st === 0 || m.st === 1; }), pr = reg.filter(function (m) { return m.st === 1; }).length, pc = reg.length ? Math.round(pr / reg.length * 100) : null;
            return '<td class="t">' + (pc === null ? '<span class="zero">sem registro</span>' : '<span style="color:' + (pc >= 75 ? '#2e9f5a' : pc >= 50 ? '#e67e22' : '#b3261e') + '">' + pr + '/' + reg.length + ' · ' + pc + '%</span>') + '</td>'; }).join('') + '</tr>'
          + '<tr><td class="n">Cada membro</td>' + linhas.map(function (r) {
            return '<td style="text-align:left;vertical-align:top">' + (r.mem.length ? r.mem.map(function (m) { return '<div class="v2pt-mm"><span>' + esc(m.nome) + '</span><b style="color:' + (m.st === 1 ? '#2e9f5a' : m.st === 0 ? '#b3261e' : 'inherit') + '">' + (m.st === 1 ? '✓ presente' : m.st === 0 ? '✗ faltou' : '–') + '</b></div>'; }).join('') : '<span class="zero">sem membros</span>') + '</td>'; }).join('') + '</tr>'
          + '</tbody></table></div><div class="mini" style="font-size:11.5px;opacity:.7;margin-top:6px">Números em cinza ainda não foram lançados: usam o valor padrão do critério. Ao tocar em − ou +, o valor é lançado na atividade escolhida.</div>';
      }
      // critérios
      h += '<h3>📋 Critérios e pontos por ocorrência' + (ed ? '<button type="button" class="v2pt-bt" id="v2ptNovoC" style="margin-left:auto">➕ Novo critério</button>' : '') + '</h3>'
        + '<div class="mini" style="font-size:12px;opacity:.75;margin-bottom:8px">Cada vez que a patrulha cumprir o critério, ganha (ou perde) os pontos indicados ao lado.</div>';
      h += crit.length ? crit.map(function (k) {
        var n = num(k.pts);
        return '<div class="v2pt-cr"><span class="pts' + (n < 0 ? ' neg' : '') + '">' + esc(fmt(n)) + '</span><div style="flex:1;min-width:0"><b>' + esc(k.nome) + '</b>' + (k.desc ? '<div class="d">' + esc(k.desc) + '</div>' : '') + '</div>'
          + (ed ? '<button type="button" class="v2pt-bt" data-ec="' + esc(k.id) + '">✏️</button><button type="button" class="v2pt-bt" data-dc="' + esc(k.id) + '" style="color:#b3261e">🗑️</button>' : '') + '</div>';
      }).join('') : '<div class="v2pt-vz">Nenhum critério cadastrado.</div>';
      // histórico
      var hist = ls.slice().sort(function (a, b) { return (b.data || '').localeCompare(a.data || '') || (b.id || '').localeCompare(a.id || ''); });
      var mostra = verTodos ? hist : hist.slice(0, 15);
      h += '<h3>🧾 Últimos lançamentos</h3>' + (mostra.length ? mostra.map(function (l) {
        var p = ps.filter(function (x) { return x.id === l.pat; })[0], k = crit.filter(function (x) { return x.id === l.crit; })[0], n = ptsOf(l);
        return '<div class="v2pt-hi"><span style="opacity:.7;min-width:78px">' + esc(dBR(l.data)) + '</span><span class="pts' + (n < 0 ? ' neg' : '') + '">' + esc(fmt(n)) + '</span><div style="flex:1;min-width:0"><b>' + esc(p ? p.nome : 'Patrulha removida') + '</b> · ' + esc(k ? k.nome : 'critério removido') + (l.qtd != null ? ' ×' + l.qtd : '') + (l.atvNome ? '<div style="font-size:12px;opacity:.75">' + esc(l.atvNome) + '</div>' : '') + (l.obs ? '<div style="font-size:12px;opacity:.75">' + esc(l.obs) + '</div>' : '') + '</div>'
          + (ed ? '<button type="button" class="v2pt-bt" data-dl="' + esc(l.id) + '" style="color:#b3261e">🗑️</button>' : '') + '</div>';
      }).join('') + (hist.length > 15 ? '<button type="button" class="v2pt-bt" id="v2ptTodos" style="margin-top:8px">' + (verTodos ? 'Mostrar menos' : 'Ver todos (' + hist.length + ')') + '</button>' : '') : '<div class="v2pt-vz">Nenhum lançamento neste período.</div>');
      host.innerHTML = h + '</div>';
      function on(id, fn) { var e = document.getElementById(id); if (e) e.onclick = fn; }
      var i1 = document.getElementById('v2ptIni'), i2 = document.getElementById('v2ptFim');
      if (i1) i1.onchange = function () { ini = this.value; desenhar(); }; if (i2) i2.onchange = function () { fim = this.value; desenhar(); };
      on('v2ptLimpa', function () { ini = ''; fim = ''; desenhar(); }); on('v2ptTodos', function () { verTodos = !verTodos; desenhar(); });
      on('v2ptNovoC', function () { formCrit(null); });
      var sa = document.getElementById('v2ptAa'), sd = document.getElementById('v2ptAd');
      if (sa) sa.onchange = function () { sel.atv = this.value; desenhar(); }; if (sd) sd.onchange = function () { sel.data = this.value || hoje(); desenhar(); };
      function gravar(pid, cid, v) {
        var lid = 'a|' + chave + '|' + pid + '|' + cid;
        d.lanc = d.lanc.filter(function (x) { return x.id !== lid; });
        if (v !== null) d.lanc.push({ id: lid, atv: chave, atvNome: nomeAtv, pat: pid, crit: cid, pts: v, data: sel.atv === '*' ? sel.data : (atvAtual ? String(atvAtual.ini).slice(0, 10) : hoje()) });
      }
      host.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () {
        var pr = b.getAttribute('data-c').split('|'), l = lancDe(pr[0], pr[1]), base = baseDe(pr[1]) || 0;
        gravar(pr[0], pr[1], (l ? num(l.pts) : base) + parseInt(pr[2], 10)); c.salvar(); desenhar();
      }; });
      on('v2ptPad', function () { ps.forEach(function (p) { crit.forEach(function (k) { if (!lancDe(p.id, k.id)) gravar(p.id, k.id, num(k.pts)); }); }); c.salvar(); desenhar(); });
      on('v2ptZera', function () { if (!confirm('Limpar todos os lançamentos desta atividade?')) return; d.lanc = d.lanc.filter(function (x) { return !(x.atv === chave && x.qtd == null); }); c.salvar(); desenhar(); });
      host.querySelectorAll('[data-ec]').forEach(function (b) { b.onclick = function () { formCrit(b.getAttribute('data-ec')); }; });
      host.querySelectorAll('[data-dc]').forEach(function (b) { b.onclick = function () {
        var id = b.getAttribute('data-dc'), usos = d.lanc.filter(function (l) { return l.crit === id; }).length;
        if (!confirm('Remover este critério?' + (usos ? '\nHá ' + usos + ' lançamento(s) com ele; os pontos continuam somando na coluna “Outros”.' : ''))) return;
        d.crit = d.crit.filter(function (k) { return k.id !== id; }); c.salvar(); desenhar();
      }; });
      host.querySelectorAll('[data-dl]').forEach(function (b) { b.onclick = function () {
        if (!confirm('Apagar este lançamento?')) return; var id = b.getAttribute('data-dl'); d.lanc = d.lanc.filter(function (l) { return l.id !== id; }); c.salvar(); desenhar();
      }; });
    }
    function formCrit(id) {
      var d = D(), k = id ? d.crit.filter(function (x) { return x.id === id; })[0] : null;
      janela(k ? '✏️ Editar critério' : '➕ Novo critério',
        '<div class="v2pt-mf"><label>Nome do critério</label><input id="v2ptCn" value="' + esc(k ? k.nome : '') + '" placeholder="Ex.: Uniforme completo" autocomplete="off"></div>'
        + '<div class="v2pt-mf"><label>Pontos por ocorrência</label><input id="v2ptCp" inputmode="decimal" value="' + esc(k ? String(k.pts).replace('.', ',') : '') + '" placeholder="Ex.: 5 (use -2 para descontar)"><div class="mini">Quanto a patrulha ganha (ou perde, se negativo) cada vez que cumprir o critério.</div></div>'
        + '<div class="v2pt-mf"><label>Quando vale (opcional)</label><textarea id="v2ptCd" rows="2" placeholder="Ex.: todos os membros de uniforme completo na abertura">' + esc(k ? k.desc || '' : '') + '</textarea></div>',
        'Salvar', function () {
          var nome = document.getElementById('v2ptCn').value.trim(), pts = document.getElementById('v2ptCp').value.trim(), desc = document.getElementById('v2ptCd').value.trim();
          if (!nome) return 'Dê um nome ao critério.'; if (pts === '' || isNaN(parseFloat(pts.replace(',', '.')))) return 'Informe os pontos (número).';
          if (k) { k.nome = nome; k.pts = num(pts); k.desc = desc; } else d.crit.push({ id: uid(), nome: nome, pts: num(pts), desc: desc });
          c.salvar(); desenhar();
        });
    }
    desenhar();
  }
  root.V2_PONT = { montar: montar };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- trava a rolagem da página de fundo enquanto houver um pop-up aberto ---------- */
(function (root) {
  if (typeof document === 'undefined') return;
  var SEL = '.almo-cat-ov,.fin-ov,.v2c-ov,.v2cv-ov,.v2p-ov,#v2PopBk,.modal-ov.open,.obs-modal-ov.open,.lis-modal-ov.open,.modal-secao-view.open,[class*="-ov"].open';
  function ligar() {
    if (document.getElementById('v2TravaCss')) return;
    var st = document.createElement('style'); st.id = 'v2TravaCss';
    st.textContent = 'html.v2-trava,html.v2-trava body{overflow:hidden!important}.almo-cat-ov,.fin-ov,.v2c-ov,.v2cv-ov,.v2p-ov,.modal-ov,.obs-modal-ov,.lis-modal-ov{overscroll-behavior:contain}.v2-popup{overscroll-behavior:contain}';
    document.head.appendChild(st);
    var agendado = false;
    function ver() {
      agendado = false;
      var t = false; try { t = !!document.querySelector(SEL); } catch (e) {}
      var h = document.documentElement; if (h.classList.contains('v2-trava') !== t) h.classList.toggle('v2-trava', t);
    }
    new MutationObserver(function () { if (!agendado) { agendado = true; root.requestAnimationFrame(ver); } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    ver();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- botão "Progresso por jovem" mais visível (todas as seções) ---------- */
(function () {
  if (typeof document === 'undefined') return;
  function ligar() {
    if (document.getElementById('v2ProgBtnCss')) return;
    var st = document.createElement('style'); st.id = 'v2ProgBtnCss';
    st.textContent = 'details.progress-section>summary.section-label{background:linear-gradient(135deg,var(--vinho,#1A6B3C),var(--vinho2,#23884D));color:#fff!important;padding:14px 16px;border-radius:10px;font-size:14px!important;font-weight:800;letter-spacing:.6px;box-shadow:0 2px 8px rgba(0,0,0,.25);margin:-4px -4px 0!important;cursor:pointer}'
      + 'details.progress-section>summary.section-label::before{content:"📊";margin-right:8px;font-size:16px}details.progress-section>summary.section-label>span{margin-left:auto;font-size:16px!important}details.progress-section[open]>summary.section-label>span{transform:rotate(180deg)}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
})();

/* =====================================================================
   V2_DOCS: página "Documentos" (Gestão das seções e Diretoria).
   Guarda os arquivos em /documentos (índice) e /v2/anexos (conteúdo).
   PDF abre dentro da página: texto para leitura no celular e páginas do próprio PDF.
   ===================================================================== */
window.V2_DOCS = (function () {
  var BASE = (window.V2_CONFIG || {}).DB_URL + '/documentos';
  var CATS = [['cerimonias', 'Cerimônias', '🕯️'], ['atas', 'Atas e reuniões', '📝'], ['modelos', 'Modelos e formulários', '📋'], ['outros', 'Outros', '📁']];
  var CATS_DOC = CATS.slice(1);
  var MODELO = "CERIMÔNIA DE DESPEDIDA\nRamo Escoteiro, para o jovem que deixa a tropa ou o grupo\n\nOs documentos do movimento pedem que as cerimônias escoteiras sejam simples, breves e significativas. Esta tem cerca de 10 a 15 minutos e funciona de dia ou de noite, com pequenas trocas indicadas em cada etapa.\n\nQUANDO FAZER\nNo fim de uma reunião, atividade ou acampamento, ou numa reunião própria. Em acampamento, o fim da tarde e a noite costumam dar o clima ideal.\n\nQUEM PARTICIPA\nToda a tropa, o jovem que parte e os escotistas. Se o jovem quiser, a família pode ser convidada e assistir de fora da formação. Combine tudo antes com ele, para não ser surpresa desconfortável.\n\nMATERIAL\nDiurno: bandeira do Brasil e bandeira do grupo no mastro.\nNoturno: uma lanterna ou vela em copo para cada pessoa e uma luz maior no centro, que pode ser o fogo de conselho ou uma lanterna grande.\nNos dois casos: a lembrança da despedida, como uma carta escrita pela patrulha, uma foto da tropa e um distintivo ou objeto simbólico escolhido pela patrulha.\n\nPREPARAÇÃO\n1. O chefe conversa com o jovem e pergunta se aceita a cerimônia e se quer falar.\n2. O monitor reúne a patrulha, e cada um escolhe uma frase curta sobre o que aprendeu ou viveu com o colega.\n3. O chefe prepara um resumo curto da trajetória do jovem: quando entrou, etapas, especialidades, atividades marcantes e o que ficou como exemplo.\n4. Escolha um lugar calmo, sem barulho de fundo.\n\nROTEIRO\n\n1. Formação\nDiurno: a tropa forma em ferradura diante do mastro, com os monitores à frente de suas patrulhas. O jovem fica com a sua patrulha.\nNoturno: a tropa forma uma roda ao redor da luz central apagada. Cada pessoa segura sua lanterna ou vela apagada. O jovem fica com a sua patrulha.\n\n2. Silêncio e abertura\nO chefe pede silêncio e Alerta. Diurno: saudação à bandeira com o grito de Alerta da tropa. Noturno: o monitor da patrulha do jovem acende a luz central, e o chefe diz: \"Esta luz representa o caminho que andamos juntos. Cada um de nós leva um pouco dela.\"\n\n3. Chamado\nO chefe chama o jovem pelo nome. Ele vai à frente da formação, diante do chefe. À noite, fica ao lado da luz central.\n\n4. Palavras do chefe\nO chefe fala pouco, de forma sincera e com fatos reais. Modelo: \"Hoje nos despedimos de (nome). Ele entrou na tropa em (ano), fez (etapas e conquistas) e deixou marcas em cada patrulha e em cada atividade. O que ele viveu aqui vai com ele para onde for.\"\n\n5. Palavras da patrulha\nO monitor fala primeiro e depois cada membro diz uma frase curta, olhando para o jovem. Quem preferir pode apenas dar um passo à frente e fazer a saudação escoteira.\n\n6. Palavras do jovem\nOpcional. Se quiser, ele diz algumas palavras. Se não quiser, basta um obrigado e o chefe segue.\n\n7. Renovação da Promessa\nO chefe chama todos para a saudação escoteira. O jovem e toda a tropa repetem juntos a Promessa: \"Prometo pela minha honra fazer o melhor possível para cumprir meus deveres para com Deus e minha Pátria, ajudar o próximo em toda e qualquer ocasião e obedecer à Lei Escoteira.\" Isso mostra que o compromisso continua depois da saída da tropa.\n\n8. Mensagem de Baden-Powell\nO chefe lê a última mensagem do fundador, que pedia, em essência: \"Tente deixar este mundo um pouco melhor do que você encontrou.\" E completa: \"Você já deixou a nossa tropa um pouco melhor, e agora o mundo espera o mesmo de você.\"\n\n9. Entrega da lembrança\nO monitor entrega a lembrança preparada pela patrulha. O chefe entrega o que for do grupo, como certificado, distintivo ou foto. Noturno: cada pessoa acende a sua lanterna ou vela na luz central, e o jovem recebe a sua por último, acesa por toda a tropa.\n\n10. Aperto de mão esquerda\nO jovem passa diante de toda a tropa, e cada um o cumprimenta com a mão esquerda, o aperto tradicional escoteiro, a mão que fica mais perto do coração. Pode haver uma palavra curta de cada um. Enquanto isso, a tropa pode cantar baixinho a Canção da Despedida, que lembra que a despedida escoteira é um até logo.\n\n11. Encerramento\nO chefe diz: \"Uma vez escoteiro, sempre escoteiro. A porta da tropa fica aberta para você.\" Todos fazem a saudação e dizem juntos \"Sempre Alerta!\". Diurno: arria-se a bandeira e a tropa é dispensada. Noturno: a luz central é apagada em silêncio por quem a acendeu, e as lanternas individuais ficam acesas até o fim da dispersão.\n\nADAPTAÇÕES\nChuva ou vento: faça dentro da sede, mantendo a mesma formação, e use a lanterna central no lugar da bandeira ou do fogo.\nTropa pequena: o próprio chefe pode ler as frases de cada patrulha.\nPassagem para o Ramo Sênior: use a cerimônia de passagem e inclua um momento de despedida da tropa antes dela.\nJovem tímido: combine antes que ele não precisa falar e que o momento de maior atenção é o da patrulha.\n\nCUIDADOS\nMantenha os textos curtos. Evite piadas ou histórias que exponham o jovem. Se usar fogo ou vela, deixe um adulto responsável pela segurança e tenha água por perto.";
  var cfgs = {}, cfg = null, itens = {}, carregado = false, erroCarga = '', ocupado = false, pdfCache = {};
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function url(sub) { return urlComAuthFirebase(BASE + (sub || '') + '.json'); }
  function sessao() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function ehDir() { var s = sessao(); return s.admin === true || s.tropa === 'diretoria' || s.tropa2 === 'diretoria'; }
  function escopoDe(it) { return (it && it.escopo) || 'grupo'; }
  function naDiretoria() { return cfg.secao === 'diretoria'; }
  // Diretoria vê e edita tudo; cada seção vê os seus e os de grupo, e edita só os seus
  function podeVer(it) { return naDiretoria() || escopoDe(it) === 'grupo' || escopoDe(it) === cfg.secao; }
  // A Diretoria vê tudo, mas só edita o que ela mesma criou. Cada seção edita só o que é da própria seção.
  function podeMexer(it) { return naDiretoria() ? (it.secao || 'diretoria') === 'diretoria' : escopoDe(it) === cfg.secao; }
  var NOMES_SEC = { grupo: 'Grupo', alcateia: 'Alcateia', escoteira: 'Escoteira', senior: 'Sênior', cla: 'Clã Pioneiro', diretoria: 'Diretoria' };
  function nomeEscopo(e) { return NOMES_SEC[e] || e; }
  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === id) return CATS[i]; return CATS[3]; }
  function tipoDe(it) {
    var a = it.anexo; if (!a) return 'texto';
    var n = String(a.name || '').toLowerCase(), t = String(a.type || '');
    if (t === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
    if (/^image\//.test(t) || /\.(png|jpe?g|gif|webp)$/.test(n)) return 'img';
    return 'outro';
  }
  function dataBr(ts) { if (!ts) return ''; var d = new Date(ts); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }

  function css() {
    if ($('v2DocsCss')) return;
    var st = document.createElement('style'); st.id = 'v2DocsCss';
    st.textContent = [
      '.dc{padding:12px ' + (cfg.padX || 14) + 'px 90px;}',
      '.dc-ttl{font-size:16px;font-weight:800;color:var(--vinho);}',
      '.dc-sub{font-size:11px;color:var(--muted);margin:2px 0 10px;}',
      '.dc-topo{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;}',
      '.dc-btn{padding:9px 13px;border-radius:10px;border:1.5px solid var(--border);background:var(--card);color:var(--text);font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;}',
      '.dc-btn.p{background:var(--vinho);border-color:var(--vinho);color:#fff;}',
      '.dc-btn.s{padding:7px 10px;font-size:12px;}',
      '.dc-btn.r{color:#b42318;}',
      '.dc-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;}',
      '.dc-chip{padding:7px 12px;border-radius:20px;border:1.5px solid var(--border);background:var(--card);color:var(--text);font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;}',
      '.dc-chip.on{border-color:var(--vinho);color:var(--vinho);box-shadow:inset 0 0 0 1px var(--vinho);}',
      '.dc-busca{width:100%;box-sizing:border-box;padding:9px 11px;border:1.5px solid var(--border);border-radius:10px;font-size:13px;background:var(--card);color:var(--text);margin-bottom:10px;font-family:inherit;}',
      '.dc-card{background:var(--card);border-radius:var(--r,12px);box-shadow:var(--shadow);padding:13px;margin-bottom:10px;border-left:4px solid var(--vinho);}',
      '.dc-nome{font-size:14px;font-weight:800;color:var(--text);}',
      '.dc-meta{font-size:10.5px;color:var(--muted);margin:3px 0 6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;}',
      '.dc-tag{background:rgba(128,128,128,.15);border-radius:10px;padding:1px 8px;font-weight:700;}',
      '.dc-desc{font-size:12.5px;color:var(--text);opacity:.85;margin-bottom:8px;white-space:pre-wrap;}',
      '.dc-acoes{display:flex;gap:6px;flex-wrap:wrap;}',
      '.dc-vazio{text-align:center;color:var(--muted);font-size:13px;padding:26px 10px;}',
      '.dc-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100020;display:flex;align-items:center;justify-content:center;padding:14px;}',
      '.dc-box{background:var(--card);color:var(--text);border-radius:10px;width:100%;max-width:560px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.45);}',
      '.dc-box h3{margin:0;padding:14px 16px 4px;font-size:16px;}',
      '.dc-corpo{padding:8px 16px;overflow:auto;flex:1;}',
      '.dc-rod{padding:10px 16px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:8px;}',
      '.dc-rod .dc-btn{flex:1;padding:11px;}',
      '.dc-lbl{display:block;font-size:10.5px;font-weight:700;color:var(--muted);margin:10px 0 3px;text-transform:uppercase;}',
      '.dc-in{width:100%;box-sizing:border-box;padding:9px 10px;border:1.5px solid var(--border);border-radius:10px;font-size:13px;background:var(--card);color:var(--text);font-family:inherit;}',
      'textarea.dc-in{min-height:130px;resize:vertical;line-height:1.45;}',
      '.dc-aviso{font-size:11.5px;color:var(--muted);margin-top:6px;}',
      '.dc-erro{font-size:12px;color:#b42318;margin-top:8px;font-weight:700;}',
      '.dc-leitor{position:fixed;inset:0;z-index:100030;background:var(--bg,#f4f1ec);display:flex;flex-direction:column;}',
      '.dc-lh{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card);box-shadow:0 1px 6px rgba(0,0,0,.18);flex-wrap:wrap;}',
      '.dc-lh .t{flex:1;min-width:120px;font-weight:800;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.dc-lh .dc-btn{padding:7px 11px;font-size:12px;}',
      '.dc-lh .dc-btn.on{background:var(--vinho);border-color:var(--vinho);color:#fff;}',
      '.dc-lc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 60px;}',
      '.dc-txt{max-width:720px;margin:0 auto;background:var(--card);color:var(--text);border-radius:10px;padding:18px 18px 26px;font-size:16px;line-height:1.6;box-shadow:var(--shadow);}',
      '.dc-txt p{margin:0 0 10px;white-space:pre-wrap;}',
      '.dc-txt .h{font-weight:800;color:var(--vinho);margin:18px 0 6px;font-size:15px;letter-spacing:.2px;}',
      '.dc-txt .n{font-weight:800;margin:14px 0 4px;}',
      '.dc-pg{max-width:900px;margin:0 auto;}',
      '.dc-pg canvas{display:block;width:100%;height:auto;background:#fff;margin:0 auto 10px;box-shadow:0 1px 6px rgba(0,0,0,.25);}',
      '.dc-pg img{display:block;max-width:100%;margin:0 auto;border-radius:6px;}',
      '.dc-msg{text-align:center;color:var(--muted);padding:30px 10px;font-size:13px;}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------- dados ---------- */
  async function carregar() {
    try {
      var r = await fetch(url('')); if (!r.ok) throw new Error('HTTP ' + r.status);
      var d = await r.json(); itens = (d && !d.error) ? d : {}; erroCarga = ''; carregado = true;
    } catch (e) { erroCarga = 'Não consegui carregar os documentos (' + e.message + ').'; }
  }
  async function gravar(id, obj) {
    var r = await fetch(url('/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'O banco recusou (HTTP ' + r.status + '). Publique as regras novas do Firebase (arquivo regras-firebase.json).' : 'Falha ao gravar (HTTP ' + r.status + ')');
    itens[id] = obj;
  }
  async function apagar(id) {
    var r = await fetch(url('/' + id), { method: 'DELETE' }); if (!r.ok) throw new Error('Falha ao excluir (HTTP ' + r.status + ')');
    delete itens[id];
  }
  async function bytesDoAnexo(a) {
    if (a.ref) {
      var r = await fetch(urlComAuthFirebase((window.V2_CONFIG || {}).DB_URL + '/' + (window.V2_CONFIG || {}).RAIZ + '/anexos/' + a.ref + '/data.json'));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var b64 = await r.json(); if (!b64) throw new Error('arquivo não encontrado');
      return b64;
    }
    if (a.data) return a.data;
    throw new Error('anexo sem conteúdo');
  }
  function b64Bytes(b64) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }

  /* ---------- PDF ---------- */
  function carregarScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('Não consegui carregar o leitor de PDF. Confira a internet.')); }; document.head.appendChild(s); }); }
  async function pdfjs() {
    if (!window.pdfjsLib) { await carregarScript('Apoio/vendor/pdfjs/pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'Apoio/vendor/pdfjs/pdf.worker.min.js'; }
    return window.pdfjsLib;
  }
  async function abrirPdf(bytes) { var lib = await pdfjs(); return lib.getDocument({ data: bytes, disableFontFace: true }).promise; }
  async function textoDoPdf(doc) {
    var out = [];
    for (var n = 1; n <= doc.numPages; n++) {
      var c = await (await doc.getPage(n)).getTextContent(), por = [], atual = null;
      c.items.forEach(function (i) {
        if (!i.str && !i.hasEOL) return;
        var y = Math.round(i.transform[5]);
        if (!atual || Math.abs(atual.y - y) > 3) { atual = { y: y, partes: [] }; por.push(atual); }
        atual.partes.push({ x: i.transform[4], s: i.str });
      });
      var linhas = por.map(function (l) { l.partes.sort(function (a, b) { return a.x - b.x; }); return { y: l.y, t: l.partes.map(function (p) { return p.s; }).join(' ').replace(/\s+/g, ' ').trim() }; }).filter(function (l) { return l.t; });
      var txt = '', ant = null, alt = 0;
      linhas.forEach(function (l) { if (ant !== null) { var gap = Math.abs(ant - l.y); txt += (gap > alt * 1.6 && alt) ? '\n\n' : '\n'; alt = alt ? Math.min(alt, gap || alt) : gap; if (!alt) alt = gap; } txt += l.t; ant = l.y; });
      out.push(txt);
    }
    return out.join('\n\n').slice(0, 60000);
  }
  function htmlTexto(t) {
    return String(t || '').split(/\n/).map(function (l) {
      var s = l.trim(); if (!s) return '';
      if (s.length < 70 && /^[A-ZÀ-Ú0-9 ,.\-()ªº\/]{4,}$/.test(s) && /[A-ZÀ-Ú]{3}/.test(s)) return '<div class="h">' + esc(s) + '</div>';
      if (/^\d{1,2}\.\s+\S/.test(s) && s.length < 60) return '<div class="n">' + esc(s) + '</div>';
      return '<p>' + esc(s) + '</p>';
    }).join('');
  }

  /* ---------- leitor ---------- */
  function travar(on) { try { document.documentElement.style.overflow = on ? 'hidden' : ''; document.body.style.overflow = on ? 'hidden' : ''; } catch (e) {} }
  async function abrir(id) {
    var it = itens[id]; if (!it) return;
    var tipo = tipoDe(it), modo = it.texto ? 'texto' : (tipo === 'pdf' || tipo === 'img' ? 'pag' : 'texto');
    var ov = document.createElement('div'); ov.className = 'dc-leitor';
    ov.innerHTML = '<div class="dc-lh"><button class="dc-btn" id="dcX">← Voltar</button><div class="t">' + esc(it.titulo) + '</div>' +
      (it.texto && (tipo === 'pdf' || tipo === 'img') ? '<button class="dc-btn" id="dcMT">Texto</button><button class="dc-btn" id="dcMP">Páginas</button>' : '') +
      (it.anexo ? '<button class="dc-btn" id="dcBx">Baixar</button>' : '') + '</div><div class="dc-lc" id="dcLC"></div>';
    document.body.appendChild(ov); travar(true);
    function fechar() { ov.remove(); travar(false); }
    $('dcX').onclick = fechar;
    var lc = $('dcLC'), seq = 0;
    function marca() { var a = $('dcMT'), b = $('dcMP'); if (a) a.classList.toggle('on', modo === 'texto'); if (b) b.classList.toggle('on', modo === 'pag'); }
    async function desenhar() {
      var meu = ++seq; marca(); lc.scrollTop = 0;
      if (modo === 'texto') {
        lc.innerHTML = it.texto ? '<div class="dc-txt">' + htmlTexto(it.texto) + '</div>' : '<div class="dc-msg">Este documento não tem versão em texto.</div>';
        return;
      }
      lc.innerHTML = '<div class="dc-msg">Abrindo o arquivo…</div>';
      try {
        var b64 = await bytesDoAnexo(it.anexo); if (meu !== seq) return;
        if (tipo === 'img') { lc.innerHTML = '<div class="dc-pg"><img alt="" src="data:' + esc(it.anexo.type || 'image/jpeg') + ';base64,' + b64 + '"></div>'; return; }
        if (tipo !== 'pdf') { lc.innerHTML = '<div class="dc-msg">Este tipo de arquivo não abre na página. Use "Baixar".</div>'; return; }
        var doc = await abrirPdf(b64Bytes(b64)); if (meu !== seq) return;
        lc.innerHTML = '<div class="dc-pg" id="dcPg"></div>'; var host = $('dcPg');
        var larg = Math.min(host.clientWidth || 360, 900), esc2 = Math.min(window.devicePixelRatio || 1, 2);
        for (var n = 1; n <= doc.numPages; n++) {
          if (meu !== seq) return;
          var pg = await doc.getPage(n), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: (larg / v0.width) * esc2 });
          var cv = document.createElement('canvas'); cv.width = Math.floor(v.width); cv.height = Math.floor(v.height); host.appendChild(cv);
          await pg.render({ canvasContext: cv.getContext('2d'), viewport: v }).promise;
        }
      } catch (e) { if (meu === seq) lc.innerHTML = '<div class="dc-msg">Não consegui abrir o arquivo: ' + esc(e.message) + '</div>'; }
    }
    if ($('dcMT')) $('dcMT').onclick = function () { modo = 'texto'; desenhar(); };
    if ($('dcMP')) $('dcMP').onclick = function () { modo = 'pag'; desenhar(); };
    if ($('dcBx')) $('dcBx').onclick = function () { V2.baixarAnexo(it.anexo); };
    desenhar();
  }

  /* ---------- formulário ---------- */
  function formulario(id, modo) {
    cfg = cfgs[modo]; var C = cfg, ehCer = modo === 'cerimonias';
    var it = id ? itens[id] : null, arq = null, tirar = false;
    var ov = document.createElement('div'); ov.className = 'dc-ov';
    ov.innerHTML = '<div class="dc-box"><h3>' + (it ? 'Editar documento' : 'Novo documento') + '</h3><div class="dc-corpo">' +
      '<label class="dc-lbl">Título</label><input class="dc-in" id="dcT" maxlength="120" value="' + esc(it ? it.titulo : '') + '">' +
      (ehCer ? '' : '<label class="dc-lbl">Categoria</label><select class="dc-in" id="dcC">' + CATS_DOC.map(function (c) { return '<option value="' + c[0] + '"' + ((it ? it.cat : (C.filtro || 'atas')) === c[0] ? ' selected' : '') + '>' + c[2] + ' ' + c[1] + '</option>'; }).join('') + '</select>') +
      (naDiretoria() ? '<label class="dc-lbl">Quem vê e edita</label><select class="dc-in" id="dcEsc">' + ['grupo', 'alcateia', 'escoteira', 'senior', 'cla', 'diretoria'].map(function (e) { return '<option value="' + e + '"' + ((it ? escopoDe(it) : 'grupo') === e ? ' selected' : '') + '>' + (e === 'grupo' ? 'Grupo todo (todas as seções veem, só a Diretoria edita)' : 'Só ' + nomeEscopo(e) + (e === 'diretoria' ? '' : ' (e a Diretoria)')) + '</option>'; }).join('') + '</select>' : '') +
      '<label class="dc-lbl">Descrição (opcional)</label><input class="dc-in" id="dcD" maxlength="240" value="' + esc(it ? it.desc : '') + '">' +
      '<label class="dc-lbl">Arquivo (PDF, foto ou outro, até 3 MB)</label>' +
      (it && it.anexo ? '<div class="dc-aviso" id="dcAtual">Arquivo atual: ' + esc(it.anexo.name) + ' <button class="dc-btn s r" type="button" id="dcTirar">Remover arquivo</button></div>' : '') +
      '<input class="dc-in" type="file" id="dcA" accept=".pdf,image/*,.doc,.docx,.odt,.txt">' +
      '<label class="dc-lbl">Texto para leitura no celular (opcional)</label><textarea class="dc-in" id="dcX" placeholder="Cole aqui o texto, ou deixe vazio. Em PDF, o texto é extraído automaticamente.">' + esc(it ? it.texto : '') + '</textarea>' +
      '<div class="dc-aviso">PDF com texto é lido e guardado também como texto, para abrir leve e legível no celular.</div><div class="dc-erro" id="dcE"></div></div>' +
      '<div class="dc-rod"><button class="dc-btn" id="dcN">Cancelar</button><button class="dc-btn p" id="dcS">Salvar</button></div></div>';
    document.body.appendChild(ov); travar(true);
    function fechar() { ov.remove(); travar(false); }
    $('dcN').onclick = fechar;
    if ($('dcTirar')) $('dcTirar').onclick = function () { tirar = true; $('dcAtual').style.display = 'none'; };
    $('dcA').onchange = function () { arq = this.files[0] || null; if (arq && !$('dcT').value.trim()) $('dcT').value = arq.name.replace(/\.[^.]+$/, ''); };
    $('dcS').onclick = async function () {
      if (ocupado) return;
      var titulo = $('dcT').value.trim(), er = $('dcE'); er.textContent = '';
      if (!titulo) { er.textContent = 'Dê um título ao documento.'; return; }
      var texto = $('dcX').value.trim();
      if (!texto && !arq && !(it && it.anexo && !tirar)) { er.textContent = 'Envie um arquivo ou escreva o texto.'; return; }
      ocupado = true; var btn = $('dcS'); btn.textContent = 'Salvando…'; btn.disabled = true;
      try {
        var s = sessao(), anexo = (it && it.anexo && !tirar) ? it.anexo : null, velho = it && it.anexo ? it.anexo : null;
        if (arq) {
          anexo = await V2.subirAnexo(arq, 'documentos');
          if (!texto && (/\.pdf$/i.test(arq.name) || arq.type === 'application/pdf')) {
            try { btn.textContent = 'Lendo o PDF…'; texto = (await textoDoPdf(await abrirPdf(new Uint8Array(await arq.arrayBuffer())))).trim(); } catch (e) { texto = ''; }
            if (texto.length < 40) texto = '';
          }
        }
        var obj = { titulo: titulo, cat: ehCer ? 'cerimonias' : $('dcC').value, escopo: it ? escopoDe(it) : (naDiretoria() ? $('dcEsc').value : C.secao), desc: $('dcD').value.trim(), texto: texto, registro: it ? it.registro : (s.registro || ''), autor: it ? it.autor : (s.nome || ''), secao: it ? it.secao : C.secao, ts: it ? it.ts : Date.now(), alteradoEm: Date.now() };
        if (naDiretoria() && it && $('dcEsc')) obj.escopo = $('dcEsc').value;
        if (anexo) obj.anexo = anexo;
        await gravar(id || ('d' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)), obj);
        if (velho && (!anexo || anexo.ref !== velho.ref)) V2.removerAnexo(velho);
        fechar(); desenharTodos();
      } catch (e) { er.textContent = e.message; btn.textContent = 'Salvar'; btn.disabled = false; }
      ocupado = false;
    };
  }

  function idModelo() { return naDiretoria() ? 'modelo_despedida' : 'modelo_despedida_' + cfg.secao; }
  async function incluirModelo(modo) {
    cfg = cfgs[modo]; var s = sessao();
    try {
      await gravar(idModelo(), { titulo: 'Cerimônia de despedida (modelo)', cat: 'cerimonias', escopo: naDiretoria() ? 'grupo' : cfg.secao, desc: 'Roteiro simples para o jovem que deixa a tropa, para dia ou noite.', texto: MODELO, registro: s.registro || '', autor: s.nome || '', secao: cfg.secao, ts: Date.now(), alteradoEm: Date.now() });
      desenharTodos();
    } catch (e) { alert(e.message); }
  }

  /* ---------- lista ---------- */
  function desenharTodos() { Object.keys(cfgs).forEach(desenhar); }
  function desenhar(modo) {
    cfg = cfgs[modo]; var C = cfg; if (!C) return; var c = $(C.container); if (!c) return; css();
    var ehCer = modo === 'cerimonias', CT = ehCer ? [CATS[0]] : CATS_DOC;
    var ids = Object.keys(itens).filter(function (k) { var it = itens[k]; return it && it.titulo && podeVer(it) && (ehCer ? it.cat === 'cerimonias' : it.cat !== 'cerimonias'); });
    var b = (C.busca || '').toLowerCase();
    var vis = ids.filter(function (k) { var it = itens[k]; return (!C.filtro || it.cat === C.filtro) && (!C.esc || escopoDe(it) === C.esc) && (!b || (it.titulo + ' ' + (it.desc || '') + ' ' + (it.texto || '')).toLowerCase().indexOf(b) >= 0); })
      .sort(function (a, z) { return (itens[z].alteradoEm || itens[z].ts || 0) - (itens[a].alteradoEm || itens[a].ts || 0); });
    var h = '<div class="dc"><div class="dc-ttl">' + (ehCer ? '🕯️ Cerimônias' : '📄 Documentos') + '</div><div class="dc-sub">' + (naDiretoria() ? 'A Diretoria vê todos os documentos e cria os de grupo, que todas as seções enxergam.' : 'Você vê e edita os documentos da sua seção e vê os de grupo, criados pela Diretoria.') + ' Toque em Abrir para ler aqui mesmo, inclusive no celular.</div>';
    var haModelo = ids.some(function (k) { return k === idModelo() || k === 'modelo_despedida'; });
    h += '<div class="dc-topo"><button class="dc-btn p" id="dcNovo' + modo + '">+ ' + (ehCer ? 'Adicionar cerimônia' : 'Adicionar documento') + '</button>' + (ehCer && !haModelo ? '<button class="dc-btn" id="dcMod' + modo + '">Incluir modelo de cerimônia de despedida</button>' : '') + '</div>';
    var escs = ['grupo'].concat(naDiretoria() ? ['alcateia', 'escoteira', 'senior', 'cla', 'diretoria'] : [C.secao]);
    h += '<div class="dc-chips"><button class="dc-chip' + (!C.esc ? ' on' : '') + '" data-e="">Todos</button>' + escs.map(function (e) { return '<button class="dc-chip' + (C.esc === e ? ' on' : '') + '" data-e="' + e + '">' + (e === 'grupo' ? 'Do grupo' : (naDiretoria() ? nomeEscopo(e) : 'Da minha seção')) + '</button>'; }).join('') + '</div>';
    if (!ehCer) h += '<div class="dc-chips"><button class="dc-chip' + (!C.filtro ? ' on' : '') + '" data-f="">Todas as categorias</button>' + CT.map(function (k) { return '<button class="dc-chip' + (C.filtro === k[0] ? ' on' : '') + '" data-f="' + k[0] + '">' + k[2] + ' ' + k[1] + '</button>'; }).join('') + '</div>';
    h += '<input class="dc-busca" id="dcB' + modo + '" placeholder="Buscar…" value="' + esc(C.busca || '') + '">';
    if (erroCarga) h += '<div class="dc-vazio">' + esc(erroCarga) + '<br><button class="dc-btn" id="dcRe' + modo + '" style="margin-top:8px">Tentar de novo</button></div>';
    else if (!carregado) h += '<div class="dc-vazio">Carregando…</div>';
    else if (!vis.length) h += '<div class="dc-vazio">' + (ids.length ? 'Nada neste filtro.' : (ehCer ? 'Ainda não há cerimônias. Adicione a primeira ou inclua o modelo.' : 'Ainda não há documentos. Adicione o primeiro.')) + '</div>';
    vis.forEach(function (k) {
      var it = itens[k], tp = tipoDe(it), ct = cat(it.cat), es = escopoDe(it);
      h += '<div class="dc-card"><div class="dc-nome">' + esc(it.titulo) + '</div><div class="dc-meta">' + (ehCer ? '' : '<span class="dc-tag">' + ct[2] + ' ' + ct[1] + '</span>') + '<span class="dc-tag">' + (es === 'grupo' ? 'Grupo' : esc(nomeEscopo(es))) + '</span><span>' + (tp === 'pdf' ? 'PDF' : tp === 'img' ? 'Imagem' : tp === 'outro' ? esc(it.anexo.name) : 'Texto') + '</span>' + (it.autor ? '<span>por ' + esc(it.autor) + '</span>' : '') + '<span>' + dataBr(it.alteradoEm || it.ts) + '</span></div>' +
        (it.desc ? '<div class="dc-desc">' + esc(it.desc) + '</div>' : '') +
        '<div class="dc-acoes"><button class="dc-btn s p" data-a="ver" data-i="' + k + '">Abrir</button>' + (it.anexo ? '<button class="dc-btn s" data-a="bx" data-i="' + k + '">Baixar</button>' : '') +
        (podeMexer(it) ? '<button class="dc-btn s" data-a="ed" data-i="' + k + '">Editar</button><button class="dc-btn s r" data-a="del" data-i="' + k + '">Excluir</button>' : '') + '</div></div>';
    });
    c.innerHTML = h + '</div>';
    $('dcNovo' + modo).onclick = function () { formulario(null, modo); };
    if ($('dcMod' + modo)) $('dcMod' + modo).onclick = function () { incluirModelo(modo); };
    if ($('dcRe' + modo)) $('dcRe' + modo).onclick = function () { abrirPag(modo, true); };
    $('dcB' + modo).oninput = function () { C.busca = this.value; var p = this.selectionStart; desenhar(modo); var n = $('dcB' + modo); n.focus(); try { n.setSelectionRange(p, p); } catch (e) {} };
    Array.prototype.forEach.call(c.querySelectorAll('.dc-chip[data-f]'), function (x) { x.onclick = function () { C.filtro = this.dataset.f; desenhar(modo); }; });
    Array.prototype.forEach.call(c.querySelectorAll('.dc-chip[data-e]'), function (x) { x.onclick = function () { C.esc = this.dataset.e; desenhar(modo); }; });
    Array.prototype.forEach.call(c.querySelectorAll('[data-a]'), function (x) {
      x.onclick = async function () {
        var i = this.dataset.i, a = this.dataset.a; cfg = C;
        if (a === 'ver') abrir(i); else if (a === 'bx') V2.baixarAnexo(itens[i].anexo); else if (a === 'ed') formulario(i, modo);
        else if (a === 'del') {
          if (!confirm('Excluir "' + itens[i].titulo + '"? Não dá para desfazer.')) return;
          var an = itens[i].anexo; try { await apagar(i); if (an) V2.removerAnexo(an); desenharTodos(); } catch (e) { alert(e.message); }
        }
      };
    });
  }
  async function abrirPag(modo, forca) {
    if (!cfgs[modo]) return; if (!carregado || forca) { erroCarga = ''; desenharTodos(); await carregar(); }
    desenharTodos();
  }
  return { montar: function (c) { cfgs[c.modo || 'docs'] = c; }, abrir: function (modo) { return abrirPag(modo || 'docs'); }, _estado: function () { return itens; } };
})();

/* =====================================================================
   V2_DIST: entrega de distintivos. O chefe (ou a Diretoria) lança o jovem ou escotista e a conquista;
   o sistema confere o estoque do almoxarifado: tem, fica "Entrega pendente" (1 unidade separada);
   não tem, fica "Aguardando compra", entra na lista de desejos do almoxarifado e a Diretoria é avisada.
   Dados em /distintivos/<id>. Histórico aparece na ficha do jovem ou do escotista.
   ===================================================================== */
window.V2_ESPEC = (function () {
  // Especialidades do guia (Especialidades Lobinho e Escoteiro), por área
  var G = {
    'Habilidades para a Vida': ['Aeronáutica', 'Administração', 'Arquitetura e Urbanismo', 'Arte Digital', 'Artes Visuais', 'Artesanato', 'Astronomia', 'Biblioteconomia', 'Cartografia', 'Comédia', 'Comunicações', 'Confeitaria', 'Construção Civil', 'Costura e Estilismo', 'Criptografia', 'Culinária', 'Design de Interiores', 'E-sports', 'Educação Financeira', 'Empreendedorismo', 'Encadernação', 'Etiqueta', 'Fiscalização de Pátio de Aeródromo', 'Fotografia', 'GPS', 'Grafite', 'HQ', 'Informática', 'Jornalismo', 'Manicure', 'Manutenção Elétrica', 'Maquete', 'Marcenaria', 'Marinharia', 'Matemática', 'Mecânica de Automóveis', 'Oratória', 'Pintura', 'Planador', 'Plastimodelismo', 'Prevenção de Incêndio', 'Produção Gráfica', 'Programação', 'Propaganda e Marketing', 'Química', 'Radioamadorismo', 'Radioescuta', 'Redes de Computadores', 'Reparos Domésticos', 'Robótica', 'Segurança no Trânsito', 'Simulação Aérea', 'Sinalização', 'Vendas', 'Videomaker', 'Web Design'],
    'Meio Ambiente': ['Acampamento', 'Agricultura', 'Animais Peçonhentos e Venenosos', 'Aquarismo', 'Aquicultura', 'Biologia', 'Botânica', 'Corrida de Orientação', 'Cuidados com Animais de Estimação', 'Culinária Mateira', 'Energia', 'Entomologia', 'Escalada', 'Espeleoturismo', 'Excursões', 'Ferramentas de Corte', 'Geologia', 'Horticultura', 'Jardinagem e Paisagismo', 'Meliponicultura', 'Meteorologia', 'Microbiologia', 'Montanhismo', 'Mountain Bike', 'Oceanologia', 'Pesca', 'Pioneiria', 'Rastreamento', 'Sobrevivência', 'Zoologia'],
    'Paz e Desenvolvimento': ['Anime', 'Arqueologia', 'Arte da Marinharia', 'Artes Cênicas', 'Brasilidades', 'Capoeira', 'Civilizações da Antiguidade', 'Cosplay', 'Culinária Típica', 'Danças Folclóricas', 'Defesa Civil', 'Escotismo Mundial', 'Fogo de Conselho', 'Genealogia', 'Geografia', 'História Aeroespacial', 'História da Aviação', 'História Brasileira', 'História da Arte', 'História do Escotismo', 'História Local', 'História Marítima', 'História Mundial', 'Inclusão', 'Informações Turísticas', 'Libras', 'Línguas', 'Literatura', 'Mitologias', 'Museologia', 'Origami', 'Paleontologia', 'Paz e Justiça', 'Poesia', 'Prevenção de Fake News', 'Tradições dos Povos Originários'],
    'Saúde e Bem-estar': ['Aeromodelismo', 'Anatomia Humana', 'Artes Marciais', 'Babá', 'Canoagem', 'Canto', 'Ciclismo', 'Coleções', 'Corrida de Rua', 'Cubo Mágico', 'Cuidados Bucais', 'Cuidados com Idosos', 'Culinária Vegetariana', 'Dança', 'Desportos Inclusivos', 'Esportes de Quadra', 'Expressão Musical', 'Futebol', 'Ginásticas', 'Hipismo', 'Ioiô', 'Jogos de Cartas Colecionáveis', 'Jogos de Tabuleiro', 'Mágica e Ilusionismo', 'Maquiagem', 'Mergulho', 'Natação', 'Nutrição', 'Patinação', 'Pipas', 'Plantas Medicinais', 'Prevenção ao Bullying', 'Prevenção aos Vícios', 'Prevenção em Saúde', 'Primeiros Socorros', 'Quebra-cabeças', 'Remo', 'RPG', 'Salvamento', 'Segurança', 'Segurança e Emergência Náutica', 'Skateboard', 'Slackline', 'Técnicas Verticais', 'Tênis', 'Tênis de Mesa', 'Tiro com Arco', 'Triatlo', 'Vela', 'Vigilância Epidemiológica', 'Xadrez', 'Yoga']
  };
  // Lista do programa anterior (sugestões antigas)
  var ANT = ['Agricultura Sustentável', 'Animais Peçonhentos', 'Arqueologia', 'Astronáutica', 'Canoagem', 'Esportes de Aventura', 'Habilidades Escoteiras', 'Liderança e Gestão', 'Tecnologia', 'Viagens'];
  var TODAS = []; Object.keys(G).forEach(function (a) { G[a].forEach(function (n) { TODAS.push({ n: n, a: a }); }); });
  TODAS.sort(function (x, y) { return x.n.localeCompare(y.n, 'pt'); });
  var RAMOS = ['alcateia', 'escoteira', 'senior', 'cla'];
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function norm(x) { return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function ramoDe(r) { return RAMOS.indexOf(r) >= 0 ? r : ''; }
  // Pioneiro não tem especialidade no programa anterior
  function programas(r) { return r === 'cla' ? ['novo'] : ['novo', 'anterior']; }
  // Novo: Lobinho/Escoteiro 1 e 2; Sênior/Pioneiro sem nível. Anterior: 1, 2 e 3.
  function niveis(r, p) { if (p === 'anterior') return ['1', '2', '3']; if (r === 'senior' || r === 'cla') return []; return ['1', '2']; }
  function sugestoes(r, p) { if (p === 'anterior') return ANT; if (r === 'senior' || r === 'cla') return []; return TODAS.map(function (x) { return x.n; }); }
  function ler(s) {
    s = String(s || '').trim(); var prog = '', nivel = '', m = s.match(/\s*\(programa (novo|anterior)\)\s*$/i);
    if (m) { prog = m[1].toLowerCase(); s = s.slice(0, m.index); }
    m = s.match(/,?\s*n[ií]vel\s*(\d)\s*$/i); if (m) { nivel = m[1]; s = s.slice(0, m.index); }
    return { base: s.trim(), nivel: nivel, prog: prog };
  }
  function compor(base, nivel, prog) { return ler(base).base + (nivel ? ', Nível ' + nivel : '') + ' (programa ' + (prog === 'anterior' ? 'anterior' : 'novo') + ')'; }
  function noGuia(nome) { var k = norm(nome); for (var i = 0; i < TODAS.length; i++) if (norm(TODAS[i].n) === k) return TODAS[i]; return null; }
  function garanteLista(id, arr, prefixo) {
    if (document.getElementById(id)) return;
    document.body.insertAdjacentHTML('beforeend', '<datalist id="' + id + '">' + arr.map(function (n) { return '<option value="' + esc((prefixo ? 'Especialidade ' : '') + n) + '">'; }).join('') + '</datalist>');
  }
  // Acrescenta Programa/Nível logo abaixo de um campo de nome. o: {ramo:fn, prefixo:bool, ativo:fn, vazio:bool, inicial:{prog,nivel}}
  function anexar(input, o) {
    if (!input) return null; if (input._v2esp) return input._v2esp; o = o || {};
    var w = document.createElement('div'); w.style.cssText = 'display:none;gap:8px;flex:1 1 100%;flex-wrap:wrap;align-items:center;margin:6px 0 2px;width:100%';
    w.innerHTML = '<select data-p class="almo-select dd-in" style="flex:1;min-width:130px"></select><select data-n class="almo-select dd-in" style="flex:1;min-width:110px"></select>';
    input.insertAdjacentElement('afterend', w);
    var P = w.querySelector('[data-p]'), N = w.querySelector('[data-n]');
    function ramo() { return ramoDe(o.ramo ? o.ramo() : ''); }
    function ativo() { return o.ativo ? !!o.ativo() : /^especialidade\b/i.test(input.value.trim()); }
    function atualizar() {
      var eh = ativo(); w.style.display = eh ? 'flex' : 'none'; if (!eh) { if (o.listaPadrao) input.setAttribute('list', o.listaPadrao); return; }
      var r = ramo(), pa = P.value, na = N.value, ps = programas(r);
      P.innerHTML = (o.vazio ? '<option value="">Programa…</option>' : '') + ps.map(function (x) { return '<option value="' + x + '">' + (x === 'novo' ? 'Programa novo' : 'Programa anterior') + '</option>'; }).join('');
      P.value = ps.indexOf(pa) >= 0 || (o.vazio && !pa) ? pa : (o.vazio ? '' : 'novo'); if (!P.value && !o.vazio) P.value = 'novo';
      var ns = P.value ? niveis(r, P.value) : [];
      N.style.display = ns.length ? '' : 'none';
      N.innerHTML = '<option value="">' + (r ? 'Nível…' : 'Sem nível') + '</option>' + ns.map(function (x) { return '<option value="' + x + '">Nível ' + x + '</option>'; }).join('');
      N.value = ns.indexOf(na) >= 0 ? na : '';
      var pp = P.value || 'novo', sg = sugestoes(r, pp), id = 'v2Esp' + (pp === 'anterior' ? 'Ant' : sg.length ? 'Novo' : 'Livre') + (o.prefixo ? 'P' : 'S');
      garanteLista(id, sg, !!o.prefixo); input.setAttribute('list', id);
    }
    function final() {
      var v = input.value.trim(); if (!ativo() || !P.value) return { nome: v };
      var r = ramo(), ns = niveis(r, P.value);
      if (ns.length && r && !N.value) return { erro: 'Escolha o nível da especialidade.' };
      return { nome: compor(v, ns.length ? N.value : '', P.value) };
    }
    input.addEventListener('input', atualizar); P.addEventListener('change', atualizar);
    var api = { atualizar: atualizar, final: final, definir: function (prog, nivel) { atualizar(); P.value = prog || P.value; atualizar(); N.value = nivel || ''; } };
    input._v2esp = api;
    if (o.inicial) api.definir(o.inicial.prog, o.inicial.nivel); else atualizar();
    return api;
  }
  return { nomes: function () { return TODAS.map(function (x) { return x.n; }); }, guia: TODAS, anterior: ANT, programas: programas, niveis: niveis, ler: ler, compor: compor, noGuia: noGuia, anexar: anexar, ramoDe: ramoDe };
})();

window.V2_DIST = (function () {
  var DB = (window.V2_CONFIG || {}).DB_URL;
  var SECS = ['alcateia', 'escoteira', 'senior', 'cla'];
  var NOMES_SEC = { alcateia: 'Alcateia', escoteira: 'Tropa Escoteira', senior: 'Tropa Sênior', cla: 'Clã Pioneiro', diretoria: 'Diretoria' };
  var ST = { pendente: ['Entrega pendente', 'ok'], aguardando: ['Aguardando compra', 'no'], entregue: ['Entregue', 'dn'], cancelado: ['Cancelado', 'dn'] };
  // Catálogo simples. R = ramos que enxergam (alcateia, escoteira, senior, cla); a Diretoria vê todos.
  // pre + detalhe = nome do item (ex.: "Insígnia" + "do Aprender"); sug = sugestões de autocompletar.
  var TODOS = ['alcateia', 'escoteira', 'senior', 'cla'];
  var ESPEC = V2_ESPEC.nomes();
  var INSIG = ['do Aprender', 'de Interesse Especial Cone Sul', 'de Interesse Especial Mundial do Meio Ambiente', 'de Interesse Especial da Lusofonia', 'de Interesse Especial da Ação Comunitária', 'da Modalidade do Ar: Aviador', 'da Modalidade do Mar: Grumete', 'da Modalidade Explorador', 'da Modalidade do Ar: Aeronauta', 'da Modalidade do Mar: Naval'];
  var CAT = [
    ['Progressão', 'j', ['alcateia'], 'Lobo Pata-Tenra'], ['Progressão', 'j', ['alcateia'], 'Lobo Saltador'], ['Progressão', 'j', ['alcateia'], 'Lobo Rastreador'], ['Progressão', 'j', ['alcateia'], 'Lobo Caçador'],
    ['Progressão', 'j', ['escoteira'], 'Pistas'], ['Progressão', 'j', ['escoteira'], 'Trilha'], ['Progressão', 'j', ['escoteira'], 'Rumo'], ['Progressão', 'j', ['escoteira'], 'Travessia'],
    ['Progressão', 'j', ['senior'], 'Escalada'], ['Progressão', 'j', ['senior'], 'Conquista'], ['Progressão', 'j', ['senior'], 'Azimute'],
    ['Progressão', 'j', ['cla'], 'Descoberta'], ['Progressão', 'j', ['cla'], 'Destino'], ['Progressão', 'j', ['cla'], 'Horizonte'],
    ['Reconhecimentos', 'j', ['alcateia'], 'Cruzeiro do Sul'], ['Reconhecimentos', 'j', ['escoteira'], 'Lis de Ouro'], ['Reconhecimentos', 'j', ['senior'], 'Escoteiro da Pátria'], ['Reconhecimentos', 'j', ['cla'], 'Insígnia de B-P'], ['Reconhecimentos', 'j', ['cla'], 'Símbolo da Partida'],
    ['Promessa e acolhida', 'j', ['alcateia'], 'Distintivo de Promessa (Lobinho)'], ['Promessa e acolhida', 'j', ['escoteira'], 'Distintivo de Promessa (Escoteiro)'], ['Promessa e acolhida', 'j', ['senior'], 'Distintivo de Promessa (Sênior)'], ['Promessa e acolhida', 'j', ['cla'], 'Distintivo de Promessa (Pioneiro)'],
    ['Promessa e acolhida', 'ja', TODOS, 'Estrela de Ano', { pre: 'Estrela de Ano', ask: 'De quantos anos?', sug: ['1 ano', '2 anos', '3 anos', '4 anos', '5 anos'] }],
    ['Promessa e acolhida', 'j', ['alcateia'], 'Certificado de Acolhida'],
    ['Nomeações', 'j', ['alcateia'], 'Primo'], ['Nomeações', 'j', ['alcateia'], 'Segundo'],
    ['Nomeações', 'j', ['escoteira', 'senior'], 'Monitor'], ['Nomeações', 'j', ['escoteira', 'senior'], 'Submonitor'],
    ['Insígnias', 'j', TODOS, 'Insígnia', { pre: 'Insígnia', ask: 'Qual insígnia? Comece a digitar', sug: INSIG }],
    ['Cordões', 'j', ['escoteira', 'senior'], 'Cordão', { pre: 'Cordão', ask: 'Qual cordão? Comece a digitar', sug: ['Vermelho e Branco'] }],
    ['Especialidades', 'j', TODOS, 'Especialidade', { pre: 'Especialidade', ask: 'Qual especialidade? Comece a digitar', sug: ESPEC }],
    ['Formação de adultos', 'a', null, 'Distintivo do Nível Preliminar'], ['Formação de adultos', 'a', null, 'Distintivo do Nível Intermediário'], ['Formação de adultos', 'a', null, 'Distintivo do Nível Avançado'],
    ['Formação de adultos', 'a', null, 'Insígnia de Madeira (2 contas)'], ['Formação de adultos', 'a', null, 'Insígnia de Madeira (3 contas, IM3)'], ['Formação de adultos', 'a', null, 'Insígnia de Madeira (4 contas, IM4)'], ['Formação de adultos', 'a', null, 'Lenço de Gilwell'],
    ['Formação de adultos', 'a', null, 'Distintivo de função', { pre: 'Distintivo de função', ask: 'Qual função?', sug: ['Chefe de Seção', 'Assistente', 'Chefe de Grupo', 'Diretor'] }],
    ['Arganéis', 'ja', null, 'Arganel', { pre: 'Arganel', ask: 'Qual arganel? Comece a digitar', sug: ['do lenço do Grupo', 'do lenço de Gilwell'] }],
    ['Outros', 'ja', null, 'Outro distintivo', { pre: 'Distintivo', ask: 'Qual distintivo?', sug: ['do Grupo Escoteiro'] }]
  ].map(function (x, i) { var o = x[4] || {}; return { id: 'c' + i, cat: x[0], pub: x[1], ramos: x[2], nome: x[3], det: !!x[4], pre: o.pre || '', pergunta: o.ask || '', sug: o.sug || [] }; });
  var cfg = null, ent = {}, alm = {}, equipe = {}, pessoasDir = {}, carregado = false, erroCarga = '', filtroSt = '', filtroSec = '', msg = null;

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function sessao() { try { return JSON.parse(localStorage.getItem('chefeSessao') || 'null') || {}; } catch (e) { return {}; } }
  function naDiretoria() { return cfg && cfg.secao === 'diretoria'; }
  function u(path) { return urlComAuthFirebase(DB + path + '.json'); }
  function chave(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\bdistintivos?\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); }
  // o nome do estoque casa com o do catálogo se for igual, ou se for o mesmo nome sem o ramo entre parênteses (ex.: "Distintivo Trilha" casa com "Trilha (Escoteiro)")
  function iguala(estoque, nome) { var a = chave(estoque), b = chave(nome); if (a === b) return true; return String(estoque).indexOf('(') < 0 && chave(String(nome).replace(/\([^)]*\)/g, '')) === a; }
  function dataBr(iso) { if (!iso) return ''; var d = new Date(iso); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function nomeFinal(c, detalhe) { return c.det ? (c.pre + ' ' + detalhe).replace(/\s+/g, ' ').trim() : c.nome; }
  function achaCat(id) { for (var i = 0; i < CAT.length; i++) if (CAT[i].id === id) return CAT[i]; return null; }

  /* ---------- dados ---------- */
  async function get(path) { var r = await fetch(u(path)); if (!r.ok) throw new Error('HTTP ' + r.status); var d = await r.json(); return d && !d.error ? d : {}; }
  async function carregar() {
    try {
      var rs = await Promise.all([get('/distintivos'), get('/almoxarifado'), get('/equipe')]);
      ent = rs[0]; alm = rs[1]; equipe = rs[2]; carregado = true; erroCarga = '';
      if (naDiretoria()) { await Promise.all(SECS.map(async function (s) { try { pessoasDir[s] = await get('/pessoas/' + s); } catch (e) { pessoasDir[s] = pessoasDir[s] || {}; } })); }
    } catch (e) { erroCarga = 'Não consegui carregar (' + e.message + ').'; }
  }
  async function put(path, obj) {
    var r = await fetch(u(path), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'O banco recusou (HTTP ' + r.status + '). Publique as regras novas do Firebase (regras-firebase.json).' : 'Falha ao gravar (HTTP ' + r.status + ')');
  }
  async function post(path, obj) {
    var r = await fetch(u(path), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
    if (!r.ok) throw new Error('Falha ao gravar (HTTP ' + r.status + ')'); return (await r.json()).name;
  }
  async function del(path) { var r = await fetch(u(path), { method: 'DELETE' }); if (!r.ok) throw new Error('Falha ao excluir (HTTP ' + r.status + ')'); }

  /* ---------- estoque ---------- */
  function veItem(it, sec) {
    if (!it || it.tipo !== 'distintivos') return false;
    if (sec === 'diretoria') return true;
    var dono = it.tropa; if (!dono || dono === sec) return true;
    if (Array.isArray(it.compartilhadoCom)) return it.compartilhadoCom.indexOf(sec) >= 0;
    return it.compartilhado === true;
  }
  function itensEstoque(nome, sec) { return Object.keys(alm).filter(function (k) { var it = alm[k]; return veItem(it, sec) && it.desejo !== true && iguala(it.nome, nome); }); }
  function itensDesejo(nome) { return Object.keys(alm).filter(function (k) { var it = alm[k]; return it && it.tipo === 'distintivos' && it.desejo === true && iguala(it.nome, nome); }); }
  function estoqueTotal(nome, sec) { return itensEstoque(nome, sec).reduce(function (t, k) { return t + (Number(alm[k].quantidade) || 0); }, 0); }
  function reservados(nome, sec) { return Object.keys(ent).filter(function (k) { var e = ent[k]; return e && e.status === 'pendente' && chave(e.nome) === chave(nome) && (sec === 'diretoria' || e.secao === sec); }).length; }

  /* ---------- ações ---------- */
  async function solicitar(d) {
    var s = sessao(), sec = cfg.secao === 'diretoria' ? d.secao : cfg.secao, nome = nomeFinal(d.cat, d.detalhe);
    var disp = estoqueTotal(nome, cfg.secao) - reservados(nome, cfg.secao);
    var tem = disp > 0, id = 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    var obj = { catId: d.cat.id, nome: nome, destTipo: d.destTipo, destId: d.destId, destNome: d.destNome, secao: sec, status: tem ? 'pendente' : 'aguardando', pedidoEm: new Date().toISOString(), pedidoPor: s.registro || '', pedidoPorNome: s.nome || '' };
    await put('/distintivos/' + id, obj); ent[id] = obj;
    if (!tem) { try { await addDesejo(nome, naDiretoria() ? 'diretoria' : cfg.secao); } catch (e) { return { ok: true, tem: false, nome: nome, aviso: 'Pedido registrado, mas não consegui incluir na lista de desejos: ' + e.message }; } }
    return { ok: true, tem: tem, nome: nome, disp: disp };
  }
  async function addDesejo(nome, tropa) {
    var ex = itensDesejo(nome)[0];
    if (ex) { var q = (Number(alm[ex].quantidade) || 0) + 1; await put('/almoxarifado/' + ex + '/quantidade', q); alm[ex].quantidade = q; return; }
    var it = { nome: nome, quantidade: 1, tipo: 'distintivos', compartilhado: false, compartilhadoCom: [], tropa: tropa, desejo: true, criadoEm: new Date().toISOString() };
    var id = await post('/almoxarifado', it); alm[id] = it;
  }
  async function tiraDesejo(nome, n) {
    var ex = itensDesejo(nome)[0]; if (!ex) return;
    var q = (Number(alm[ex].quantidade) || 0) - n;
    if (q <= 0) { try { await del('/almoxarifado/' + ex); delete alm[ex]; } catch (e) {} } else { try { await put('/almoxarifado/' + ex + '/quantidade', q); alm[ex].quantidade = q; } catch (e) {} }
  }
  async function entregar(id) {
    var e = ent[id], s = sessao(), aviso = '';
    if (!e || e.status !== 'pendente') return;
    var itens = itensEstoque(e.nome, cfg.secao).filter(function (k) { return (Number(alm[k].quantidade) || 0) > 0; });
    itens.sort(function (a, b) { return (alm[a].tropa === e.secao ? 0 : 1) - (alm[b].tropa === e.secao ? 0 : 1); });
    var mudou = { status: 'entregue', entregueEm: new Date().toISOString(), entreguePorNome: s.nome || '', entreguePor: s.registro || '' };
    await put('/distintivos/' + id, Object.assign({}, e, mudou)); Object.assign(e, mudou);
    if (itens[0]) { try { var q = Math.max(0, (Number(alm[itens[0]].quantidade) || 0) - 1); await put('/almoxarifado/' + itens[0] + '/quantidade', q); alm[itens[0]].quantidade = q; } catch (er) { aviso = 'Entrega registrada, mas não consegui baixar o estoque. Ajuste no almoxarifado.'; } }
    else aviso = 'Entrega registrada. Não achei o item no estoque para baixar, confira o almoxarifado.';
    return aviso;
  }
  async function cancelar(id) {
    var e = ent[id]; if (!e || (e.status !== 'pendente' && e.status !== 'aguardando')) return;
    var antes = e.status; await put('/distintivos/' + id, Object.assign({}, e, { status: 'cancelado', canceladoEm: new Date().toISOString() })); e.status = 'cancelado';
    if (antes === 'aguardando') await tiraDesejo(e.nome, 1);
  }
  // Diretoria: registra a compra de N unidades, soma no estoque e libera os pedidos mais antigos
  async function registrarCompra(nome, n) {
    var ex = itensEstoque(nome, 'diretoria')[0];
    if (ex) { var q = (Number(alm[ex].quantidade) || 0) + n; await put('/almoxarifado/' + ex + '/quantidade', q); alm[ex].quantidade = q; }
    else { var it = { nome: nome, quantidade: n, tipo: 'distintivos', compartilhado: true, compartilhadoCom: SECS.slice(), tropa: 'diretoria', criadoEm: new Date().toISOString() }; var id = await post('/almoxarifado', it); alm[id] = it; }
    var fila = Object.keys(ent).filter(function (k) { return ent[k].status === 'aguardando' && chave(ent[k].nome) === chave(nome); }).sort(function (a, b) { return String(ent[a].pedidoEm).localeCompare(String(ent[b].pedidoEm)); }).slice(0, n);
    for (var i = 0; i < fila.length; i++) { await put('/distintivos/' + fila[i], Object.assign({}, ent[fila[i]], { status: 'pendente', compradoEm: new Date().toISOString() })); ent[fila[i]].status = 'pendente'; }
    await tiraDesejo(nome, n);
    return fila.length;
  }

  /* ---------- destinatários ---------- */
  function jovensDe(sec) {
    if (sec === cfg.secao && cfg.jovens) { try { return (cfg.jovens() || []).filter(function (j) { return !j.arquivado; }).map(function (j) { return { id: j.id, nome: j.nome }; }); } catch (e) { return []; } }
    var d = pessoasDir[sec] || {}; return Object.keys(d).filter(function (k) { return d[k] && (d[k].tela || d[k].nome); }).map(function (k) { return { id: k, nome: d[k].tela || d[k].nome }; });
  }
  function adultosDe(sec) {
    return Object.keys(equipe).filter(function (k) { var x = equipe[k]; return x && (x.nome || x.registro) && (x.tropa === sec || x.tropa2 === sec); }).map(function (k) { return { id: k, nome: equipe[k].nome || ('Registro ' + equipe[k].registro) }; });
  }
  function todosAdultos() { return Object.keys(equipe).filter(function (k) { var x = equipe[k]; return x && (x.nome || x.registro); }).map(function (k) { return { id: k, nome: equipe[k].nome || ('Registro ' + equipe[k].registro), sec: equipe[k].tropa || '' }; }); }

  /* ---------- tela ---------- */
  function css() {
    if ($('v2DistCss')) return;
    var st = document.createElement('style'); st.id = 'v2DistCss';
    st.textContent = '.dd{padding:12px ' + (cfg.padX || 14) + 'px 90px}.dd-ttl{font-size:16px;font-weight:800;color:var(--vinho)}.dd-sub{font-size:11px;color:var(--muted);margin:2px 0 10px}' +
      '.dd-c{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-bottom:10px}.dd-h{font-weight:800;font-size:14px;margin:0 0 8px}' +
      '.dd-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.dd-in{box-sizing:border-box;padding:9px 10px;border:1.5px solid var(--border);border-radius:10px;font-size:13px;background:var(--card);color:var(--text);font-family:inherit;flex:1;min-width:150px}' +
      '.dd-b{padding:9px 13px;border-radius:10px;border:1.5px solid var(--border);background:var(--card);color:var(--text);font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit}.dd-b.p{background:var(--vinho);border-color:var(--vinho);color:#fff}.dd-b.s{padding:6px 10px;font-size:12px}.dd-b.r{color:#b42318}' +
      '.dd-p{font-size:11.5px;padding:2px 10px;border-radius:8px;font-weight:700;white-space:nowrap}.dd-p.ok{background:rgba(46,125,50,.18);color:#2e7d32}.dd-p.no{background:rgba(237,137,0,.2);color:#b26a00}.dd-p.dn{background:rgba(128,128,128,.15);color:var(--muted)}' +
      '.dd-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--border);font-size:13px;flex-wrap:wrap}.dd-row small{display:block;color:var(--muted);font-size:11px}' +
      '.dd-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px}.dd-m div{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:9px 11px}.dd-m span{display:block;font-size:11px;color:var(--muted)}.dd-m b{font-size:20px}' +
      '.dd-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.dd-chip{padding:6px 11px;border-radius:20px;border:1.5px solid var(--border);background:var(--card);color:var(--text);font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}.dd-chip.on{border-color:var(--vinho);color:var(--vinho)}' +
      '.dd-msg{border-radius:12px;padding:11px 13px;margin-bottom:10px;font-size:13px;border:1px solid}.dd-msg.ok{border-color:#2e7d32;background:rgba(46,125,50,.1)}.dd-msg.no{border-color:#b26a00;background:rgba(237,137,0,.12)}.dd-msg.er{border-color:#b42318;background:rgba(180,35,24,.1)}.dd-vazio{text-align:center;color:var(--muted);font-size:13px;padding:18px}';
    document.head.appendChild(st);
  }
  function opcoesCat(pub, sec) {
    var grupos = {}, ordem = []; CAT.forEach(function (c) { if (pub && c.pub !== 'ja' && c.pub !== pub) return; if (sec && c.ramos && c.ramos.indexOf(sec) < 0) return; if (!grupos[c.cat]) { grupos[c.cat] = []; ordem.push(c.cat); } grupos[c.cat].push(c); });
    return ordem.map(function (g) { return '<optgroup label="' + esc(g) + '">' + grupos[g].map(function (c) { return '<option value="' + c.id + '">' + esc(c.det ? c.nome + ' (especificar)' : c.nome) + '</option>'; }).join('') + '</optgroup>'; }).join('');
  }
  function opcoesDest(sec) {
    var js = jovensDe(sec).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); }), as = (sec ? adultosDe(sec) : todosAdultos()).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
    return '<optgroup label="Jovens">' + js.map(function (j) { return '<option value="j|' + esc(j.id) + '">' + esc(j.nome) + '</option>'; }).join('') + '</optgroup>' +
      '<optgroup label="Escotistas">' + as.map(function (a) { return '<option value="a|' + esc(a.id) + '">' + esc(a.nome) + '</option>'; }).join('') + '</optgroup>';
  }
  function chipSt(e) { var s = ST[e.status] || ['', 'dn']; return '<span class="dd-p ' + s[1] + '">' + s[0] + (e.status === 'entregue' ? ' em ' + dataBr(e.entregueEm) : '') + '</span>'; }
  function linha(k, mostraSec) {
    var e = ent[k], acao = '';
    if (e.status === 'pendente') acao = '<button class="dd-b s p" data-a="ent" data-i="' + k + '">Marcar como entregue</button><button class="dd-b s r" data-a="can" data-i="' + k + '">Cancelar</button>';
    else if (e.status === 'aguardando') acao = '<button class="dd-b s r" data-a="can" data-i="' + k + '">Cancelar</button>';
    return '<div class="dd-row"><span>' + esc(e.destNome) + ' · ' + esc(e.nome) + '<small>' + (mostraSec ? esc(NOMES_SEC[e.secao] || e.secao) + ' · ' : '') + (e.destTipo === 'a' ? 'Escotista · ' : '') + 'pedido por ' + esc(e.pedidoPorNome || '?') + ' em ' + dataBr(e.pedidoEm) + (e.entreguePorNome ? ' · entregue por ' + esc(e.entreguePorNome) : '') + '</small></span><span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + chipSt(e) + acao + '</span></div>';
  }
  function desenhar() {
    if (!cfg) return; var c = $(cfg.container); if (!c) return; css();
    var dir = naDiretoria(), sec = cfg.secao;
    var ks = Object.keys(ent).filter(function (k) { var e = ent[k]; return e && (dir || e.secao === sec); });
    var conta = function (s) { return ks.filter(function (k) { return ent[k].status === s; }).length; };
    var mes = new Date().toISOString().slice(0, 7);
    var h = '<div class="dd"><div class="dd-ttl">🏅 Entrega de distintivos</div><div class="dd-sub">' + (dir ? 'A Diretoria vê os pedidos de todas as seções e pode lançar para jovens e escotistas.' : 'Lance a conquista do jovem ou do escotista. O sistema confere o estoque do almoxarifado.') + '</div>';
    if (msg) h += '<div class="dd-msg ' + msg.t + '">' + msg.h + '</div>';
    if (dir) h += '<div class="dd-m"><div><span>Entregas pendentes</span><b>' + conta('pendente') + '</b></div><div><span>Aguardando compra</span><b>' + conta('aguardando') + '</b></div><div><span>Entregues no mês</span><b>' + ks.filter(function (k) { return ent[k].status === 'entregue' && String(ent[k].entregueEm).slice(0, 7) === mes; }).length + '</b></div></div>';
    if (dir) {
      var grp = {}; ks.forEach(function (k) { var e = ent[k]; if (e.status !== 'aguardando') return; var g = grp[chave(e.nome)] = grp[chave(e.nome)] || { nome: e.nome, n: 0, secs: {} }; g.n++; g.secs[e.secao] = (g.secs[e.secao] || 0) + 1; });
      var gl = Object.keys(grp);
      h += '<div class="dd-c"><div class="dd-r" style="justify-content:space-between"><p class="dd-h" style="margin:0">Lista de compras</p>' + (gl.length ? '<span class="dd-p no">' + gl.length + (gl.length === 1 ? ' item' : ' itens') + '</span>' : '') + '</div>' +
        (gl.length ? gl.map(function (g, i) { var G = grp[g]; return '<div class="dd-row"><span>' + esc(G.nome) + '<small>' + Object.keys(G.secs).map(function (s) { return esc(NOMES_SEC[s] || s) + ' ' + G.secs[s]; }).join(' · ') + '</small></span><span style="display:flex;gap:6px;align-items:center"><input class="dd-in" type="number" min="1" value="' + G.n + '" id="ddQ' + i + '" style="max-width:80px;min-width:60px;flex:none;text-align:center"><button class="dd-b s p" data-a="comp" data-n="' + esc(G.nome) + '" data-q="ddQ' + i + '">Registrar compra</button></span></div>'; }).join('') : '<div class="dd-vazio">Nenhum distintivo aguardando compra.</div>') + '</div>';
    }
    h += painelConf();
    h += '<div class="dd-c"><p class="dd-h">Lançar conquista</p><div class="dd-r">' +
      (dir ? '<select class="dd-in" id="ddSec"><option value="">Escotistas de todas as seções</option>' + SECS.map(function (s) { return '<option value="' + s + '">' + esc(NOMES_SEC[s]) + '</option>'; }).join('') + '</select>' : '') +
      '<select class="dd-in" id="ddDest">' + opcoesDest(dir ? '' : sec) + '</select><select class="dd-in" id="ddCat"></select><input class="dd-in" id="ddDet" style="display:none" maxlength="60" autocomplete="off"><datalist id="ddSug"></datalist><button class="dd-b p" id="ddSol">Solicitar</button></div></div>';
    h += '<div class="dd-c"><p class="dd-h">' + (dir ? 'Todos os pedidos' : 'Pedidos da seção') + '</p><div class="dd-chips">' + [['', 'Todos'], ['pendente', 'Entrega pendente'], ['aguardando', 'Aguardando compra'], ['entregue', 'Entregues']].map(function (x) { return '<button class="dd-chip' + (filtroSt === x[0] ? ' on' : '') + '" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (dir) h += '<div class="dd-chips">' + [['', 'Todas as seções']].concat(SECS.map(function (s) { return [s, NOMES_SEC[s]]; })).map(function (x) { return '<button class="dd-chip' + (filtroSec === x[0] ? ' on' : '') + '" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var vis = ks.filter(function (k) { return (!filtroSt || ent[k].status === filtroSt) && (!filtroSec || ent[k].secao === filtroSec) && ent[k].status !== 'cancelado'; }).sort(function (a, b) { return String(ent[b].pedidoEm).localeCompare(String(ent[a].pedidoEm)); });
    h += erroCarga ? '<div class="dd-vazio">' + esc(erroCarga) + '</div>' : !carregado ? '<div class="dd-vazio">Carregando…</div>' : vis.length ? vis.map(function (k) { return linha(k, dir); }).join('') : '<div class="dd-vazio">Nenhum pedido por aqui.</div>';
    c.innerHTML = h + '</div></div>';
    ligar();
  }

  /* ---------- conferência das especialidades já declaradas (formato antigo → programa novo/anterior) ---------- */
  var confAberto = false, confGrupos = [];
  function ramoItem(tipo, o) { return V2_ESPEC.ramoDe(tipo === 'ent' ? o.secao : o.tropa); }
  function levantaConf() {
    var dir = naDiretoria(), sec = cfg.secao, mapa = {};
    function add(tipo, id, o) {
      var nome = String(o && o.nome || ''); if (!/^especialidade\b/i.test(nome)) return; if (V2_ESPEC.ler(nome).prog) return;
      if (tipo === 'ent' && o.status === 'cancelado') return;
      var r = ramoItem(tipo, o); if (!dir && r !== sec) return;
      var k = r + '|' + nome, g = mapa[k] = mapa[k] || { nome: nome, ramo: r, itens: [] }; g.itens.push({ tipo: tipo, id: id });
    }
    Object.keys(ent).forEach(function (k) { add('ent', k, ent[k]); });
    Object.keys(alm).forEach(function (k) { add('alm', k, alm[k]); });
    confGrupos = Object.keys(mapa).map(function (k) { return mapa[k]; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt'); });
    return confGrupos;
  }
  function painelConf() {
    if (!carregado) return '';
    var gs = levantaConf(); if (!gs.length) return '';
    var h = '<div class="dd-c"><div class="dd-r" style="justify-content:space-between"><p class="dd-h" style="margin:0">🔄 Especialidades já declaradas no formato antigo</p><button class="dd-b s" id="ddConfBtn">' + (confAberto ? 'Fechar' : 'Conferir (' + gs.length + ')') + '</button></div>';
    if (confAberto) {
      h += '<div class="dd-sub" style="margin:6px 0">Escolha o programa (e o nível, quando houver) de cada uma e toque em Aplicar. O nome muda no estoque, na lista de desejos e nos pedidos. Se o nome está no guia, já sugiro Programa novo; se não está, Programa anterior.</div>';
      gs.forEach(function (g, i) {
        var base = V2_ESPEC.ler(g.nome).base.replace(/^especialidade\s*/i, ''), bate = !!V2_ESPEC.noGuia(base), ps = V2_ESPEC.programas(g.ramo), pre = (bate || ps.length < 2) ? 'novo' : 'anterior';
        h += '<div class="dd-row"><span>' + esc(g.nome) + '<small>' + esc(NOMES_SEC[g.ramo] || 'Diretoria') + ' · ' + g.itens.length + (g.itens.length === 1 ? ' registro' : ' registros') + (bate ? ' · está no guia' : ' · não está no guia') + (g.ramo === 'cla' ? ' · Pioneiro não tem programa anterior' : '') + '</small></span>' +
          '<span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><select class="dd-in" id="cfP' + i + '" data-i="' + i + '" style="min-width:130px;flex:none">' + ps.map(function (x) { return '<option value="' + x + '"' + (x === pre ? ' selected' : '') + '>' + (x === 'novo' ? 'Programa novo' : 'Programa anterior') + '</option>'; }).join('') + '</select>' +
          '<select class="dd-in" id="cfN' + i + '" style="min-width:100px;flex:none"></select><button class="dd-b s p" data-cf="' + i + '">Aplicar</button></span></div>';
      });
    }
    return h + '</div>';
  }
  function ligarConf() {
    var c = $(cfg.container); if (!c) return;
    var btn = $('ddConfBtn'); if (btn) btn.onclick = function () { confAberto = !confAberto; desenhar(); };
    if (!confAberto) return;
    confGrupos.forEach(function (g, i) {
      var P = $('cfP' + i), N = $('cfN' + i); if (!P || !N) return;
      var pinta = function () { var ns = V2_ESPEC.niveis(g.ramo, P.value); N.style.display = ns.length ? '' : 'none'; N.innerHTML = '<option value="">' + (g.ramo ? 'Nível…' : 'Sem nível') + '</option>' + ns.map(function (x) { return '<option value="' + x + '">Nível ' + x + '</option>'; }).join(''); };
      P.onchange = pinta; pinta();
    });
    Array.prototype.forEach.call(c.querySelectorAll('[data-cf]'), function (b) {
      b.onclick = async function () {
        var i = +this.dataset.cf, g = confGrupos[i], P = $('cfP' + i), N = $('cfN' + i), ns = V2_ESPEC.niveis(g.ramo, P.value);
        if (ns.length && g.ramo && !N.value) { msg = { t: 'er', h: 'Escolha o nível de ' + esc(g.nome) + '.' }; return desenhar(); }
        var novo = V2_ESPEC.compor(g.nome, ns.length ? N.value : '', P.value); this.disabled = true;
        try {
          for (var j = 0; j < g.itens.length; j++) {
            var it = g.itens[j];
            if (it.tipo === 'ent') { await put('/distintivos/' + it.id + '/nome', novo); ent[it.id].nome = novo; }
            else { await put('/almoxarifado/' + it.id + '/nome', novo); alm[it.id].nome = novo; }
          }
          msg = { t: 'ok', h: '<b>' + esc(g.nome) + '</b> virou <b>' + esc(novo) + '</b>.' };
        } catch (e) { msg = { t: 'er', h: 'Não consegui alterar tudo: ' + esc(e.message) + '. Confira e tente de novo.' }; }
        desenhar(); if (cfg.aoMudar) cfg.aoMudar();
      };
    });
  }
  function ligar() {
    var c = $(cfg.container), dir = naDiretoria();
    ligarConf();
    function trocaCat() { var d = $('ddDest').value.split('|')[0]; var ant = $('ddCat').value; $('ddCat').innerHTML = opcoesCat(d, dir ? ($('ddSec').value || '') : cfg.secao); if (ant && $('ddCat').querySelector('option[value="' + ant + '"]')) $('ddCat').value = ant; det(); }
    function det() { var cat = achaCat($('ddCat').value); $('ddDet').style.display = cat && cat.det ? '' : 'none'; $('ddDet').placeholder = cat ? cat.pergunta : ''; $('ddDet').value = ''; if (cat && cat.det) { $('ddSug').innerHTML = cat.sug.map(function (x) { return '<option value="' + esc(x) + '">'; }).join(''); $('ddDet').setAttribute('list', 'ddSug'); } if ($('ddDet')._v2esp) $('ddDet')._v2esp.atualizar(); }
    V2_ESPEC.anexar($('ddDet'), { prefixo: false, ramo: function () { return dir ? ($('ddSec').value || '') : cfg.secao; }, ativo: function () { var c = achaCat($('ddCat').value); return !!(c && c.pre === 'Especialidade'); } });
    $('ddDest').onchange = trocaCat; $('ddCat').onchange = det;
    if (dir) $('ddSec').onchange = function () { $('ddDest').innerHTML = opcoesDest(this.value); trocaCat(); };
    trocaCat();
    $('ddSol').onclick = async function () {
      var b = this, cat = achaCat($('ddCat').value), dst = $('ddDest').value.split('|'), det = $('ddDet').value.trim();
      if (!dst[1]) { msg = { t: 'er', h: 'Escolha quem recebe o distintivo.' }; return desenhar(); }
      if (cat.det && !det) { msg = { t: 'er', h: 'Informe: ' + esc(cat.pergunta) + '.' }; return desenhar(); }
      if (cat.pre === 'Especialidade' && $('ddDet')._v2esp) { var fe = $('ddDet')._v2esp.final(); if (fe.erro) { msg = { t: 'er', h: esc(fe.erro) }; return desenhar(); } det = fe.nome; }
      var opt = $('ddDest').selectedOptions[0], secDest = cfg.secao;
      if (dir) { secDest = $('ddSec').value; if (!secDest) secDest = (equipe[dst[1]] || {}).tropa || 'diretoria'; }
      b.disabled = true; b.textContent = 'Verificando…';
      try {
        var r = await solicitar({ cat: cat, detalhe: det, destTipo: dst[0], destId: dst[1], destNome: opt.textContent, secao: secDest });
        msg = r.tem ? { t: 'ok', h: '<b>' + esc(r.nome) + '</b> para ' + esc(opt.textContent) + ': tem ' + r.disp + ' no estoque. Já separei 1. <b>Entrega pendente.</b>' } : { t: 'no', h: '<b>' + esc(r.nome) + '</b> para ' + esc(opt.textContent) + ': sem estoque. Entrou na lista de compras e a Diretoria foi avisada. <b>Aguardando compra.</b>' + (r.aviso ? '<br>' + esc(r.aviso) : '') };
      } catch (e) { msg = { t: 'er', h: esc(e.message) }; }
      desenhar();
    };
    Array.prototype.forEach.call(c.querySelectorAll('[data-f]'), function (x) { x.onclick = function () { filtroSt = this.dataset.f; desenhar(); }; });
    Array.prototype.forEach.call(c.querySelectorAll('[data-s]'), function (x) { x.onclick = function () { filtroSec = this.dataset.s; desenhar(); }; });
    Array.prototype.forEach.call(c.querySelectorAll('[data-a]'), function (x) {
      x.onclick = async function () {
        var a = this.dataset.a, i = this.dataset.i; this.disabled = true;
        try {
          if (a === 'ent') { var av = await entregar(i); msg = av ? { t: 'no', h: esc(av) } : { t: 'ok', h: 'Entrega registrada.' }; }
          else if (a === 'can') { if (!confirm('Cancelar este pedido?')) { this.disabled = false; return; } await cancelar(i); msg = { t: 'ok', h: 'Pedido cancelado.' }; }
          else if (a === 'comp') { var n = Math.max(1, parseInt($(this.dataset.q).value) || 1), lib = await registrarCompra(this.dataset.n, n); msg = { t: 'ok', h: 'Compra registrada: ' + n + ' un. de ' + esc(this.dataset.n) + ' no estoque. ' + lib + (lib === 1 ? ' pedido virou' : ' pedidos viraram') + ' entrega pendente.' }; }
        } catch (e) { msg = { t: 'er', h: esc(e.message) }; }
        desenhar(); if (cfg.aoMudar) cfg.aoMudar();
      };
    });
  }
  async function abrir(forca) { if (!cfg) return; if (!carregado || forca) { msg = null; desenhar(); await carregar(); } else await carregar(); desenhar(); if (cfg.aoMudar) cfg.aoMudar(); }

  /* ---------- histórico na ficha + aviso para a Diretoria ---------- */
  async function historicoHtml(tipo, id) {
    var d; try { d = await get('/distintivos'); } catch (e) { return '<div class="mini">Não consegui carregar o histórico de distintivos.</div>'; }
    var ks = Object.keys(d).filter(function (k) { var e = d[k]; return e && e.destTipo === tipo && e.destId === id && e.status !== 'cancelado'; }).sort(function (a, b) { return String(d[b].pedidoEm).localeCompare(String(d[a].pedidoEm)); });
    if (!ks.length) return '<div class="mini" style="opacity:.7">Nenhum distintivo lançado ainda.</div>';
    return ks.map(function (k) { var e = d[k], s = ST[e.status] || ['', 'dn']; return '<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--border,#ddd);font-size:12.5px"><span>' + esc(e.nome) + '<br><span class="mini" style="font-size:11px;opacity:.7">' + (e.status === 'entregue' ? 'Entregue em ' + dataBr(e.entregueEm) + (e.entreguePorNome ? ' por ' + esc(e.entreguePorNome) : '') : 'Pedido em ' + dataBr(e.pedidoEm)) + '</span></span><b style="white-space:nowrap;font-size:11.5px">' + s[0] + '</b></div>'; }).join('');
  }
  async function contarAguardando() { try { var d = await get('/distintivos'); return Object.keys(d).filter(function (k) { return d[k] && d[k].status === 'aguardando'; }).length; } catch (e) { return 0; } }
  function sugestoesDatalist() { var nomes = []; CAT.forEach(function (c) { if (c.det) c.sug.forEach(function (x) { nomes.push(c.pre + ' ' + x); }); else nomes.push(c.nome); }); return '<datalist id="v2DistLista">' + nomes.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>'; }

  if (typeof document !== 'undefined') { var injeta = function () { if (!$('v2DistLista')) document.body.insertAdjacentHTML('beforeend', sugestoesDatalist()); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injeta); else injeta(); }
  return { montar: function (c) { cfg = c; }, abrir: abrir, historicoHtml: historicoHtml, contarAguardando: contarAguardando, sugestoesDatalist: sugestoesDatalist, catalogo: CAT, _estado: function () { return { ent: ent, alm: alm }; } };
})();
