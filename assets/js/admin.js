/* ============================================================
   Administração da Casa Belmont — página separada (admin.html).
   Só aqui ficam login, postar foto + legenda e excluir post.
   A página do cliente (index.html) não carrega este arquivo e
   não mostra nenhum controle de administração.
   Login de demonstração entregue pessoalmente pelo Alisson.
   Em produção: autenticação real no servidor (ver README).
   ============================================================ */
(function () {
  "use strict";
  /* conferência do login demo sem senha escrita no código */
  var LOGIN_DEMO = { usuario: "belmont", hash: 1807725941 };
  function hashDemo(s) { var h = 5381; for (var r = 0; r < 1000; r++) { for (var i = 0; i < s.length; i++) { h = ((h * 33) + s.charCodeAt(i)) >>> 0; } } return h; }
  var vitrine = window.CasaBelmontVitrine;

  var formLogin = document.getElementById("formLogin");
  var formPost = document.getElementById("formPost");
  var loginErro = document.getElementById("loginErro");
  var postOk = document.getElementById("postOk");
  var postFoto = document.getElementById("postFoto");
  var fotoPreview = document.getElementById("fotoPreview");
  var fotoRotulo = document.getElementById("fotoRotulo");
  var fotoReduzida = null;

  function atualizarPainel() {
    var logado = vitrine.estaLogado();
    document.documentElement.classList.toggle("adm-conectado", logado);
    formLogin.hidden = logado;
    formPost.hidden = !logado;
    document.querySelector("#painel .painel-sub").hidden = logado;
  }

  formLogin.addEventListener("submit", function (evento) {
    evento.preventDefault();
    var usuario = document.getElementById("loginUsuario").value.trim().toLowerCase();
    var senha = document.getElementById("loginSenha").value;
    if (usuario === LOGIN_DEMO.usuario && hashDemo(usuario + ":" + senha) === LOGIN_DEMO.hash) {
      localStorage.setItem(vitrine.chaveSessao, "1");
      loginErro.hidden = true;
      atualizarPainel();
      vitrine.desenharFeed();
    } else {
      loginErro.hidden = false;
    }
  });

  document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem(vitrine.chaveSessao);
    atualizarPainel();
    vitrine.desenharFeed();
  });

  /* reduz a foto no navegador antes de salvar no localStorage */
  postFoto.addEventListener("change", function () {
    var arquivo = postFoto.files && postFoto.files[0];
    fotoReduzida = null;
    fotoPreview.hidden = true;
    if (!arquivo) { fotoRotulo.textContent = "Escolher a foto do resultado"; return; }
    fotoRotulo.textContent = "Foto escolhida: " + arquivo.name;
    var leitor = new FileReader();
    leitor.onload = function () {
      var imagem = new Image();
      imagem.onload = function () {
        var max = 1080;
        var escala = Math.min(1, max / Math.max(imagem.width, imagem.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(imagem.width * escala);
        canvas.height = Math.round(imagem.height * escala);
        canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
        fotoReduzida = canvas.toDataURL("image/jpeg", 0.82);
        fotoPreview.src = fotoReduzida;
        fotoPreview.hidden = false;
      };
      imagem.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });

  formPost.addEventListener("submit", function (evento) {
    evento.preventDefault();
    var legenda = document.getElementById("postLegenda").value.trim();
    if (!fotoReduzida || !legenda) return;
    var posts = vitrine.carregarPosts();
    posts.unshift({
      id: "post-" + Date.now(),
      exemplo: false,
      foto: fotoReduzida,
      legenda: legenda,
      data: new Date().toISOString()
    });
    try {
      vitrine.salvarPosts(posts);
    } catch (e) {
      alert("O navegador ficou sem espaço pra guardar a foto neste modelo. Exclui uma postagem antiga e tenta de novo.");
      return;
    }
    formPost.reset();
    fotoReduzida = null;
    fotoPreview.hidden = true;
    fotoRotulo.textContent = "Escolher a foto do resultado";
    postOk.hidden = false;
    vitrine.desenharFeed();
    feed.scrollTop = 0;
  });

  atualizarPainel();
})();
