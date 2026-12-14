/* ============================================================
   Vitrine viva da Casa Belmont — o sistema que eu criei pra
   você postar a foto do resultado e atualizar sua página
   sozinho, como uma rede social em miniatura do salão.

   Página do cliente: só visualização da vitrine, curtir e
   comentar. Nenhum login ou controle de administração fica
   nesta página — postar/excluir é só na página separada
   página separada de administração.
   - Os posts, curtidas e comentários ficam salvos no
     navegador (localStorage), então publicar funciona de
     verdade neste aparelho.
   - A foto escolhida é reduzida no próprio navegador antes
     de salvar, pra não estourar o espaço do localStorage.
   - As postagens de exemplo usam ilustrações próprias em
     SVG (marrom/preto/dourado), sem foto de ninguém — na
     página de verdade entram as suas fotos de resultados.

   Para virar produção (ver README):
   - Trocar o login demo por autenticação real no servidor.
   - Trocar o localStorage por chamadas de API (listar, criar,
     excluir posts) com banco de dados.
   - Enviar a foto para um armazenamento de imagens no servidor
     em vez de guardar em base64 no navegador.
   As funções carregarPosts/salvarPosts são o ponto de troca.
   ============================================================ */

(function () {
  "use strict";

  var CHAVE_POSTS = "casa-belmont-vitrine-posts-v1";
  var CHAVE_SESSAO = "casa-belmont-vitrine-logado";
  var CHAVE_INTERACOES = "casa-belmont-vitrine-interacoes-v1";

  /* ---------- ilustrações de exemplo (SVG próprio, sem pessoas) ---------- */
  function ilustracao(tipo) {
    var fundos = {
      mechas: ["#33220f", "#17100b"],
      coloracao: ["#3d2110", "#180d06"],
      corte: ["#2b1d12", "#100a06"],
      tratamento: ["#2e2412", "#120d07"],
      unhas: ["#35201a", "#160c09"],
      workshop: ["#2b1d12", "#0d0906"]
    };
    var f = fundos[tipo] || fundos.mechas;
    var ondas =
      '<g fill="none" stroke-linecap="round">' +
      '<path d="M270 60 C 215 200, 325 300, 268 470 C 240 555, 282 600, 270 650" stroke="#e9d29a" stroke-width="20"/>' +
      '<path d="M335 50 C 288 195, 392 300, 338 475 C 312 558, 350 602, 338 650" stroke="#c9a35c" stroke-width="26"/>' +
      '<path d="M402 65 C 362 205, 458 305, 406 468 C 382 548, 416 595, 405 650" stroke="#a97f42" stroke-width="18"/>' +
      '<path d="M205 85 C 168 215, 258 312, 208 460" stroke="#8a6a33" stroke-width="13"/>' +
      '<path d="M465 100 C 438 220, 512 315, 468 450" stroke="#e9d29a" stroke-width="10" stroke-opacity=".75"/></g>';
    var arcos =
      '<path d="M170 650 V300 a160 160 0 0 1 320 0 V650" fill="none" stroke="#c9a35c" stroke-width="3"/>' +
      '<path d="M205 650 V315 a125 125 0 0 1 250 0 V650" fill="none" stroke="#c9a35c" stroke-opacity=".45" stroke-width="2"/>';
    var brilhos =
      '<g fill="#e9d29a"><circle cx="120" cy="130" r="4"/><circle cx="540" cy="110" r="3.5"/>' +
      '<circle cx="575" cy="300" r="4"/><circle cx="85" cy="360" r="3.5"/>' +
      '<circle cx="520" cy="520" r="3.5"/><circle cx="140" cy="560" r="4"/></g>';
    var centro = "";
    if (tipo === "corte") {
      centro =
        '<g fill="none" stroke="#e9d29a" stroke-width="9" stroke-linecap="round">' +
        '<circle cx="255" cy="440" r="42"/><circle cx="255" cy="255" r="42"/>' +
        '<path d="M288 282 445 430M288 413 445 265"/></g>';
    } else if (tipo === "unhas") {
      centro =
        '<g><rect x="268" y="300" width="124" height="185" rx="24" fill="#1c130b" stroke="#c9a35c" stroke-width="3"/>' +
        '<path d="M300 300v-62a30 30 0 0 1 60 0v62" fill="none" stroke="#e9d29a" stroke-width="10" stroke-linecap="round"/>' +
        '<ellipse cx="330" cy="392" rx="30" ry="42" fill="#c9a35c"/></g>';
    } else if (tipo === "workshop") {
      centro =
        '<g fill="none" stroke="#e9d29a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M170 285 330 215l160 70-160 70z"/><path d="M235 325v85c0 34 190 34 190 0v-85"/>' +
        '<path d="M490 285v105"/></g>';
    } else if (tipo === "tratamento") {
      centro =
        '<g fill="none" stroke="#e9d29a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M330 165c52 78 104 130 104 198a104 104 0 1 1-208 0c0-68 52-120 104-198Z"/>' +
        '<path d="M282 372a52 52 0 0 0 48 48"/></g>';
    } else if (tipo === "coloracao") {
      centro =
        '<g fill="none" stroke-width="16"><circle cx="330" cy="345" r="128" stroke="#8a4b26"/>' +
        '<circle cx="330" cy="345" r="92" stroke="#c97e45"/>' +
        '<circle cx="330" cy="345" r="56" stroke="#e9d29a"/></g>';
    }
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 650">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + f[0] + '"/><stop offset="1" stop-color="' + f[1] + '"/>' +
      "</linearGradient></defs>" +
      '<rect width="660" height="650" fill="url(#g)"/>' +
      arcos +
      (tipo === "mechas" ? ondas : centro) +
      brilhos +
      '<text x="330" y="612" font-family="Georgia,serif" font-size="30" letter-spacing="6" fill="#c9a35c" text-anchor="middle">CASA BELMONT</text>' +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- postagens de exemplo ---------- */
  var POSTS_EXEMPLO = [
    {
      id: "exemplo-mechas",
      exemplo: true,
      foto: ilustracao("mechas"),
      legenda: "Loiro iluminado saindo da cadeira ✨ Mechas + tratamento pra manter o brilho. É esse tipo de resultado que você posta aqui, direto do celular.",
      data: "2026-12-12T15:30:00"
    },
    {
      id: "exemplo-coloracao",
      exemplo: true,
      foto: ilustracao("coloracao"),
      legenda: "Coloração nova, cor viva e cabelo tratado. A cliente vê o resultado aqui e já chama no WhatsApp pra agendar o dela.",
      data: "2026-12-11T11:00:00"
    },
    {
      id: "exemplo-corte",
      exemplo: true,
      foto: ilustracao("corte"),
      legenda: "Corte do dia ✂️ Postou, apareceu na página na hora — sem depender de ninguém pra atualizar.",
      data: "2026-12-10T17:45:00"
    },
    {
      id: "exemplo-workshop",
      exemplo: true,
      foto: ilustracao("workshop"),
      legenda: "Workshop de mechas para profissionais: turma nova em breve. Anuncia aqui e o profissional interessado chama no WhatsApp.",
      data: "2026-12-09T09:15:00"
    }
  ];

  /* ---------- armazenamento (ponto de troca pra produção) ---------- */
  function ler(chave, padrao) {
    try {
      var bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch (e) {
      return padrao;
    }
  }
  function carregarPosts() { return ler(CHAVE_POSTS, []); }
  function salvarPosts(posts) { localStorage.setItem(CHAVE_POSTS, JSON.stringify(posts)); }
  function carregarInteracoes() { return ler(CHAVE_INTERACOES, {}); }
  function salvarInteracoes(i) { localStorage.setItem(CHAVE_INTERACOES, JSON.stringify(i)); }
  function interacaoDoPost(postId) {
    var todas = carregarInteracoes();
    if (!todas[postId]) todas[postId] = { curtidas: 0, curtiu: false, comentarios: [] };
    return { todas: todas, atual: todas[postId] };
  }
  function estaLogado() { return localStorage.getItem(CHAVE_SESSAO) === "1"; }

  /* ---------- utilidades ---------- */
  function escapar(texto) {
    return String(texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function formatarData(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) +
      " · " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  var feed = document.getElementById("feed");

  /* ---------- desenhar o feed ---------- */
  function desenharFeed() {
    var posts = carregarPosts().concat(POSTS_EXEMPLO);
    feed.innerHTML = "";
    if (!posts.length) {
      feed.innerHTML = '<p class="feed-vazio">Ainda não tem postagem por aqui. Volte em breve para ver os resultados.</p>';
      return;
    }
    posts.forEach(function (post) {
      var inter = interacaoDoPost(post.id).atual;
      var cartao = document.createElement("article");
      cartao.className = "post";
      cartao.innerHTML =
        '<div class="post-foto"><img src="' + post.foto + '" alt="Foto do resultado postado pela Casa Belmont">' +
        (post.exemplo ? '<span class="selo-exemplo">Exemplo ilustrativo</span>' : "") +
        "</div>" +
        '<div class="post-corpo">' +
        '<p class="post-legenda"><strong>Casa Belmont</strong> ' + escapar(post.legenda) + "</p>" +
        '<p class="post-data">' + formatarData(post.data) + "</p>" +
        '<div class="post-acoes">' +
        '<button type="button" class="btn-curtir' + (inter.curtiu ? " curtido" : "") + '" aria-label="Curtir esta postagem">' +
        '<span class="coracao">' + (inter.curtiu ? "♥" : "♡") + "</span>" +
        "<span>" + inter.curtidas + (inter.curtidas === 1 ? " curtida" : " curtidas") + "</span></button>" +
        (!post.exemplo && window.CASA_BELMONT_ADMIN && estaLogado()
          ? '<button type="button" class="btn-excluir">Excluir postagem</button>'
          : "") +
        "</div>" +
        '<ul class="comentarios">' +
        inter.comentarios.map(function (c) {
          return "<li><strong>Visitante</strong> " + escapar(c) + "</li>";
        }).join("") +
        "</ul>" +
        '<form class="form-comentario">' +
        '<input type="text" maxlength="200" placeholder="Comentar como visitante…" aria-label="Escrever um comentário">' +
        '<button type="submit">Enviar</button></form>' +
        "</div>";

      cartao.querySelector(".btn-curtir").addEventListener("click", function () {
        var dados = interacaoDoPost(post.id);
        dados.atual.curtiu = !dados.atual.curtiu;
        dados.atual.curtidas = Math.max(0, dados.atual.curtidas + (dados.atual.curtiu ? 1 : -1));
        salvarInteracoes(dados.todas);
        desenharFeed();
      });

      var btnExcluir = cartao.querySelector(".btn-excluir");
      if (btnExcluir) {
        btnExcluir.addEventListener("click", function () {
          salvarPosts(carregarPosts().filter(function (p) { return p.id !== post.id; }));
          desenharFeed();
        });
      }

      cartao.querySelector(".form-comentario").addEventListener("submit", function (evento) {
        evento.preventDefault();
        var campo = evento.target.querySelector("input");
        var texto = campo.value.trim();
        if (!texto) return;
        var dados = interacaoDoPost(post.id);
        dados.atual.comentarios.push(texto);
        salvarInteracoes(dados.todas);
        desenharFeed();
      });

      feed.appendChild(cartao);
    });
  }
  window.CasaBelmontVitrine = {
    desenharFeed: desenharFeed,
    carregarPosts: carregarPosts,
    salvarPosts: salvarPosts,
    estaLogado: estaLogado,
    chaveSessao: CHAVE_SESSAO
  };
  desenharFeed();
})();
