/* =====================================================================
   CENTRAL DE NOVIDADES DO PAINEL
   Para anunciar uma melhoria nova, adicione um item NO TOPO da lista
   "novidades" abaixo (mais recente primeiro), com um "id" novo e único.
   O sino acende sozinho para quem ainda não viu. Nada mais precisa mudar.
   ===================================================================== */
const NOVIDADES_CONFIG = {
  "chave": "casa-belmont",
  "subtitulo": "Melhorias que foram entrando na sua página, pra você aproveitar tudo.",
  "fundo": "linear-gradient(160deg,#211710,#17100b)",
  "fundoItem": "rgba(255,255,255,.04)",
  "fundoBotao": "rgba(255,255,255,.04)",
  "texto": "#f6efe6",
  "suave": "#cdbba6",
  "borda": "rgba(255,255,255,.16)",
  "destaque": "#c9a35c",
  "destaqueTexto": "#dfbd78",
  "textoDestaque": "#171208",
  "selo": "#e5484d",
  "novidades": [
    {
          "id": "nicho-completo-2026-12-15",
          "data": "15/12/2026",
          "titulo": "Agenda completa: lembrete, lista de espera e ficha da cliente",
          "texto": "Seu salão ganhou o pacote de agenda dos grandes: botão de lembrete/confirmação no WhatsApp com mensagem pronta, lista de espera quando a agenda lotar, avaliação pós-atendimento na página (só aparece a que você aprovar), sinal Pix configurável por você e a ficha da cliente com a fórmula da cor e o histórico de visitas.",
          "comoUsar": "nos próximos atendimentos, toque em “Lembrar / confirmar”; quem entrar na lista de espera pela página aparece aqui para você chamar quando abrir vaga; cadastre a fórmula da cor na ficha de cada cliente."
    },
    {
      "id": "gestao-completa-2026-12-14",
      "data": "14/12/2026",
      "titulo": "Agora você cuida da agenda e dos serviços aqui",
      "texto": "Sua área ganhou um painel de gestão: atendimentos de hoje e dos próximos dias, clientes cadastradas, serviços do salão e postagens da vitrine — tudo num lugar só, junto de postar foto.",
      "comoUsar": "cadastre a cliente com serviço, data e hora; mude o status pra confirmado, concluído ou cancelado; e edite os serviços quando quiser."
    },
    {
      "id": "adm-direto",
      "data": "13/12/2026",
      "titulo": "Entrou uma vez, não pede senha de novo",
      "texto": "Depois que você entra nesta área, ela lembra de você: abrir de novo cai direto no painel de postar, sem tela de login no caminho.",
      "comoUsar": "nada pra fazer — é só abrir e postar."
    },
    {
      "id": "admin-separado",
      "data": "13/12/2026",
      "titulo": "Sua área de postar é separada da página da cliente",
      "texto": "Quem visita a página da Casa Belmont só vê a vitrine, curte e comenta. Postar e apagar foto acontece só aqui, nesta página que só a equipe conhece.",
      "comoUsar": "guarde o endereço desta página e poste os resultados por aqui; eles aparecem na vitrine na hora."
    },
    {
      "id": "vitrine-viva",
      "data": "13/12/2026",
      "titulo": "Vitrine viva: você atualiza sozinha",
      "texto": "Sua página não fica parada: cada resultado que você posta entra na vitrine com foto e legenda, e a cliente vê o trabalho mais recente sem você depender de ninguém pra atualizar.",
      "comoUsar": "escolha a foto do resultado, escreva a legenda e publique."
    }
  ]
};

(function () {
  "use strict";
  const cfg = NOVIDADES_CONFIG;
  const chaveLidas = cfg.chave + "-novidades-lidas";

  function lerLidas() {
    try {
      const v = JSON.parse(localStorage.getItem(chaveLidas) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function salvarLidas(ids) {
    try { localStorage.setItem(chaveLidas, JSON.stringify(ids)); } catch (e) {}
  }
  function naoLidas() {
    const lidas = lerLidas();
    return cfg.novidades.filter(n => !lidas.includes(n.id));
  }
  function escapar(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const css = `
  .nov-sino{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;flex:0 0 42px;border-radius:50%;border:1px solid ${cfg.borda};background:${cfg.fundoBotao};color:${cfg.texto};cursor:pointer;padding:0;transition:border-color .2s,transform .2s}
  .nov-sino:hover{border-color:${cfg.destaque};transform:translateY(-1px)}
  .nov-sino svg{width:20px;height:20px;display:block}
  .nov-selo{position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;padding:0 5px;border-radius:99px;background:${cfg.selo};color:#fff;font-size:11px;font-weight:700;line-height:19px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.35)}
  .nov-selo[hidden]{display:none!important}
  #nov-modal{position:fixed;inset:0;z-index:90;background:rgba(8,6,5,.72);backdrop-filter:blur(6px);display:grid;place-items:start center;padding:18px;overflow-y:auto}
  #nov-modal[hidden]{display:none!important}
  .nov-caixa{position:relative;width:min(560px,96vw);margin-top:clamp(8px,6vh,56px);background:${cfg.fundo};color:${cfg.texto};border:1px solid ${cfg.borda};border-radius:20px;padding:24px;box-shadow:0 30px 80px rgba(0,0,0,.5);font-family:inherit}
  .nov-caixa h2{margin:2px 40px 4px 0;font-size:26px}
  .nov-sub{color:${cfg.suave};font-size:14px;margin:0 0 16px}
  .nov-fechar{position:absolute;top:10px;right:16px;background:none;border:0;color:${cfg.texto};font-size:34px;line-height:1;cursor:pointer;padding:4px}
  .nov-lista{display:grid;gap:12px}
  .nov-item{border:1px solid ${cfg.borda};border-radius:16px;padding:16px;background:${cfg.fundoItem}}
  .nov-item.nova{border-color:${cfg.destaque}}
  .nov-item-topo{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}
  .nov-item h3{margin:0;font-size:17px}
  .nov-data{color:${cfg.suave};font-size:12px;white-space:nowrap}
  .nov-badge{background:${cfg.destaque};color:${cfg.textoDestaque};border-radius:99px;padding:2px 9px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
  .nov-item p{margin:8px 0 0;color:${cfg.suave};font-size:15px;line-height:1.55}
  .nov-item .nov-como{color:${cfg.texto}}
  .nov-item .nov-como strong{color:${cfg.destaqueTexto}}
  @media(max-width:560px){.nov-caixa{padding:20px 16px}.nov-caixa h2{font-size:23px}}
  `;

  function montar() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const sino = document.createElement("button");
    sino.type = "button";
    sino.className = "nov-sino";
    sino.id = "nov-sino";
    sino.setAttribute("aria-label", "Novidades do painel");
    sino.title = "Novidades do painel";
    sino.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>' +
      '<span class="nov-selo" id="nov-selo" hidden></span>';

    const destino =
      document.querySelector("header .topo-acoes") ||
      document.querySelector("header .topo-in") ||
      document.querySelector("header.topo") ||
      document.querySelector("header") ||
      document.body;
    destino.appendChild(sino);

    const modal = document.createElement("div");
    modal.id = "nov-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "nov-titulo");
    document.body.appendChild(modal);

    function atualizarSelo() {
      const n = naoLidas().length;
      const selo = sino.querySelector("#nov-selo");
      selo.textContent = n > 9 ? "9+" : String(n);
      selo.hidden = n === 0;
      sino.setAttribute("aria-label",
        n ? "Novidades do painel, " + n + " não lida" + (n > 1 ? "s" : "") : "Novidades do painel");
    }

    function renderizar() {
      const lidas = lerLidas();
      const itens = cfg.novidades.map(n => {
        const nova = !lidas.includes(n.id);
        return '<article class="nov-item' + (nova ? " nova" : "") + '">' +
          '<div class="nov-item-topo"><h3>' + escapar(n.titulo) + "</h3>" +
          (nova ? '<span class="nov-badge">Novo</span>' : "") +
          '<span class="nov-data">' + escapar(n.data) + "</span></div>" +
          "<p>" + escapar(n.texto) + "</p>" +
          (n.comoUsar ? '<p class="nov-como"><strong>Como usar:</strong> ' + escapar(n.comoUsar) + "</p>" : "") +
          "</article>";
      }).join("");
      modal.innerHTML =
        '<div class="nov-caixa">' +
        '<button type="button" class="nov-fechar" id="nov-fechar" aria-label="Fechar novidades">×</button>' +
        '<h2 id="nov-titulo">Novidades do seu painel</h2>' +
        '<p class="nov-sub">' + escapar(cfg.subtitulo) + "</p>" +
        '<div class="nov-lista">' + itens + "</div></div>";
      modal.querySelector("#nov-fechar").addEventListener("click", fechar);
    }

    function abrir() {
      renderizar();
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      /* Viu a central: marca tudo como lido e apaga o selo. */
      salvarLidas(cfg.novidades.map(n => n.id));
      atualizarSelo();
      const fecharBtn = modal.querySelector("#nov-fechar");
      if (fecharBtn) fecharBtn.focus();
    }
    function fechar() {
      modal.hidden = true;
      document.body.style.overflow = "";
      sino.focus();
    }

    sino.addEventListener("click", abrir);
    modal.addEventListener("click", e => { if (e.target === modal) fechar(); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !modal.hidden) fechar();
    });

    atualizarSelo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montar);
  } else {
    montar();
  }
})();
