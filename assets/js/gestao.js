/* ============================================================
   Gestão do painel — dashboard, agenda, cadastro e serviços.
   Adaptação do padrão admin da SL Presents (métricas + CRUD
   com busca + status) para atendimento/agenda.
   Demonstração: tudo fica no localStorage deste aparelho.
   Em produção, trocar ler/salvar por chamadas de API.
   ============================================================ */
(function () {
  "use strict";
  var CFG = {
  "prefixo": "casa-belmont-gestao",
  "chaveSessao": "casa-belmont-vitrine-logado",
  "chavePosts": "casa-belmont-vitrine-posts-v1",
  "titulo": "Gestão do salão",
  "subtitulo": "Sua agenda, suas clientes e seus serviços num lugar só — junto da vitrine.",
  "agendaId": "agendamentos",
  "pessoasId": null,
  "rotuloHoje": "Atendimentos de hoje",
  "rotuloPessoas": "Clientes cadastradas",
  "entidades": [
    {
      "id": "agendamentos",
      "titulo": "Agendamentos e clientes",
      "botaoNovo": "Cadastrar cliente",
      "ordenarData": true,
      "vazio": "Nenhuma cliente cadastrada ainda. Cadastra a primeira aqui em cima.",
      "campos": [
        {
          "key": "nome",
          "label": "Nome da cliente",
          "required": true,
          "placeholder": "Nome da cliente"
        },
        {
          "key": "whatsapp",
          "label": "WhatsApp",
          "type": "tel",
          "placeholder": "(00) 00000-0000"
        },
        {
          "key": "servico",
          "label": "Serviço",
          "type": "select",
          "dinamico": "servicos",
          "options": []
        },
        {
          "key": "data",
          "label": "Data",
          "type": "date",
          "required": true
        },
        {
          "key": "hora",
          "label": "Hora",
          "type": "time"
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            {
              "valor": "confirmado",
              "rotulo": "Confirmado"
            },
            {
              "valor": "concluido",
              "rotulo": "Concluído"
            },
            {
              "valor": "cancelado",
              "rotulo": "Cancelado"
            }
          ]
        },
        {
          "key": "observacao",
          "label": "Observação",
          "type": "textarea",
          "placeholder": "Ex.: prefere horário da tarde"
        }
      ],
      "sementes": [
        {
          "nome": "Cliente exemplo 1",
          "whatsapp": "(00) 00000-0000",
          "servico": "Corte",
          "dataDesloc": 0,
          "hora": "10:00",
          "status": "confirmado",
          "observacao": "Demonstração — apague quando cadastrar de verdade."
        },
        {
          "nome": "Cliente exemplo 2",
          "whatsapp": "(00) 00000-0000",
          "servico": "Mechas & loiros",
          "dataDesloc": 1,
          "hora": "14:00",
          "status": "confirmado",
          "observacao": "Demonstração — apague quando cadastrar de verdade."
        }
      ]
    },
    {
      "id": "servicos",
      "titulo": "Serviços do salão",
      "botaoNovo": "Cadastrar serviço",
      "vazio": "Nenhum serviço cadastrado ainda.",
      "campos": [
        {
          "key": "nome",
          "label": "Nome do serviço",
          "required": true,
          "placeholder": "Ex.: Corte"
        },
        {
          "key": "duracao",
          "label": "Duração (minutos)",
          "type": "number",
          "min": 0,
          "placeholder": "Ex.: 60"
        },
        {
          "key": "preco",
          "label": "Preço (opcional)",
          "placeholder": "Deixe vazio = sob consulta"
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            {
              "valor": "ativo",
              "rotulo": "Ativo"
            },
            {
              "valor": "oculto",
              "rotulo": "Oculto"
            }
          ]
        }
      ],
      "sementes": [
        {
          "nome": "Mechas & loiros",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        },
        {
          "nome": "Coloração",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        },
        {
          "nome": "Corte",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        },
        {
          "nome": "Tratamento",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        },
        {
          "nome": "Unhas",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        },
        {
          "nome": "Workshops para profissionais",
          "duracao": "",
          "preco": "",
          "status": "ativo"
        }
      ]
    }
  ]
};
  var raiz = document.getElementById("gestao");
  if (!raiz) return;

  function ler(chave, padrao) {
    try { var v = JSON.parse(localStorage.getItem(chave) || "null"); return v == null ? padrao : v; }
    catch (e) { return padrao; }
  }
  function salvar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function hojeISO(desloc) {
    var d = new Date(); d.setDate(d.getDate() + (desloc || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dataBR(iso) {
    if (!iso) return "sem data";
    var p = iso.split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }
  function logado() {
    try { return localStorage.getItem(CFG.chaveSessao) === "1" || sessionStorage.getItem(CFG.chaveSessao) === "1"; }
    catch (e) { return false; }
  }

  /* ---------- dados (semeia exemplos genéricos uma única vez) ---------- */
  var dados = {};
  CFG.entidades.forEach(function (ent) {
    var chave = CFG.prefixo + "-" + ent.id + "-v1";
    var lista = ler(chave, null);
    if (!Array.isArray(lista)) {
      lista = (ent.sementes || []).map(function (s, i) {
        var item = Object.assign({ id: ent.id + "-exemplo-" + (i + 1), exemplo: true }, s);
        if (item.dataDesloc != null) { item.data = hojeISO(item.dataDesloc); delete item.dataDesloc; }
        return item;
      });
      salvar(chave, lista);
    }
    dados[ent.id] = lista;
  });
  function persistir(entId) { salvar(CFG.prefixo + "-" + entId + "-v1", dados[entId]); }
  function entidade(id) { return CFG.entidades.filter(function (e) { return e.id === id; })[0]; }
  function rotuloStatus(ent, valor) {
    var campo = ent.campos.filter(function (c) { return c.key === "status"; })[0];
    if (!campo) return valor || "";
    var op = (campo.options || []).filter(function (o) { return o.valor === valor; })[0];
    return op ? op.rotulo : (valor || "");
  }

  /* ---------- dashboard ---------- */
  function metricas() {
    var agenda = dados[CFG.agendaId] || [];
    var hoje = hojeISO(0), limite = hojeISO(7);
    var deHoje = agenda.filter(function (a) { return a.data === hoje && a.status !== "cancelado"; }).length;
    var proximos = agenda.filter(function (a) { return a.data > hoje && a.data <= limite && a.status !== "cancelado"; }).length;
    var pessoas;
    if (CFG.pessoasId && dados[CFG.pessoasId]) {
      pessoas = dados[CFG.pessoasId].length;
    } else {
      var nomes = {};
      agenda.forEach(function (a) { if (a.nome) nomes[a.nome.trim().toLowerCase()] = 1; });
      pessoas = Object.keys(nomes).length;
    }
    var servicosAtivos = (dados.servicos || []).filter(function (s) { return s.status !== "oculto"; }).length;
    var posts = ler(CFG.chavePosts, []);
    return [
      { rotulo: CFG.rotuloHoje, valor: deHoje },
      { rotulo: "Próximos 7 dias", valor: proximos },
      { rotulo: CFG.rotuloPessoas, valor: pessoas },
      { rotulo: "Serviços ativos", valor: servicosAtivos },
      { rotulo: "Postagens suas na vitrine", valor: Array.isArray(posts) ? posts.length : 0 }
    ];
  }
  function proximosItens() {
    var hoje = hojeISO(0);
    return (dados[CFG.agendaId] || [])
      .filter(function (a) { return a.data >= hoje && a.status !== "cancelado"; })
      .sort(function (a, b) { return (a.data + (a.hora || "")).localeCompare(b.data + (b.hora || "")); })
      .slice(0, 5);
  }

  /* ---------- render ---------- */
  var editando = {};   /* entId -> id em edição */
  var buscas = {};     /* entId -> texto */

  function campoHTML(ent, campo) {
    var id = "g-" + ent.id + "-" + campo.key;
    var req = campo.required ? " required" : "";
    var ph = campo.placeholder ? ' placeholder="' + esc(campo.placeholder) + '"' : "";
    var controle;
    if (campo.type === "select") {
      var ops = (campo.options || []).map(function (o) {
        return '<option value="' + esc(o.valor) + '">' + esc(o.rotulo) + "</option>";
      }).join("");
      if (campo.dinamico) {
        ops = (dados[campo.dinamico] || []).map(function (i) {
          return '<option value="' + esc(i.nome) + '">' + esc(i.nome) + "</option>";
        }).join("") + ops;
      }
      controle = '<select id="' + id + '" name="' + campo.key + '"' + req + ">" + ops + "</select>";
    } else if (campo.type === "textarea") {
      controle = '<textarea id="' + id + '" name="' + campo.key + '" rows="2"' + ph + req + "></textarea>";
    } else {
      controle = '<input id="' + id + '" name="' + campo.key + '" type="' + (campo.type || "text") + '"' +
        (campo.min != null ? ' min="' + campo.min + '"' : "") + ph + req + ">";
    }
    return '<label class="g-campo"><span>' + esc(campo.label) + (campo.required ? " *" : "") + "</span>" + controle + "</label>";
  }

  function resumoItem(ent, item) {
    var partes = [];
    ent.campos.forEach(function (c) {
      if (c.key === "nome" || c.key === "status" || !item[c.key]) return;
      var v = item[c.key];
      if (c.key === "data") v = dataBR(v);
      if (c.key === "duracao") v = v + " min";
      if (c.key === "preco") v = "R$ " + v;
      if (c.type === "select") {
        var op = (c.options || []).filter(function (o) { return o.valor === v; })[0];
        if (op) v = op.rotulo;
      }
      partes.push(esc(v));
    });
    if (ent.id === "servicos" && !item.preco) partes.push("preço sob consulta");
    if (ent.id === "servicos" && !item.duracao) partes.push("duração a definir");
    return partes.join(" · ");
  }

  function listaHTML(ent) {
    var termo = (buscas[ent.id] || "").trim().toLowerCase();
    var itens = dados[ent.id].slice();
    if (ent.ordenarData) itens.sort(function (a, b) {
      return ((a.data || "") + (a.hora || "")).localeCompare((b.data || "") + (b.hora || ""));
    });
    if (termo) itens = itens.filter(function (i) {
      return JSON.stringify(i).toLowerCase().indexOf(termo) > -1 ||
        rotuloStatus(ent, i.status).toLowerCase().indexOf(termo) > -1;
    });
    if (!itens.length) return '<p class="g-vazio">' + (termo ? "Nada encontrado pra essa busca." : ent.vazio) + "</p>";
    return itens.map(function (item) {
      var status = item.status
        ? '<span class="g-status g-status-' + esc(item.status) + '">' + esc(rotuloStatus(ent, item.status)) + "</span>" : "";
      var exemplo = item.exemplo ? '<span class="g-exemplo">exemplo</span>' : "";
      var digitos = String(item.whatsapp || "").replace(/\D/g, "");
      var zap = digitos.length >= 10 && !/^0+$/.test(digitos)
        ? '<a class="g-mini" target="_blank" rel="noopener" href="https://wa.me/' + (digitos.length <= 11 ? "55" + digitos : digitos) + '">WhatsApp</a>' : "";
      var campoStatus = ent.campos.filter(function (c) { return c.key === "status"; })[0];
      var troca = campoStatus
        ? '<select class="g-troca" data-troca="' + ent.id + ":" + item.id + '" aria-label="Mudar status de ' + esc(item.nome || "") + '">' +
          campoStatus.options.map(function (o) {
            return '<option value="' + esc(o.valor) + '"' + (o.valor === item.status ? " selected" : "") + ">" + esc(o.rotulo) + "</option>";
          }).join("") + "</select>" : "";
      return '<article class="g-item"><div class="g-item-topo"><strong>' + esc(item.nome || "Sem nome") + "</strong>" +
        status + exemplo + '</div><p class="g-item-info">' + resumoItem(ent, item) + '</p>' +
        '<div class="g-item-acoes">' + troca + zap +
        '<button type="button" class="g-mini" data-editar="' + ent.id + ":" + item.id + '">Editar</button>' +
        '<button type="button" class="g-mini g-excluir" data-excluir="' + ent.id + ":" + item.id + '">Excluir</button>' +
        "</div></article>";
    }).join("");
  }

  function secaoHTML(ent) {
    return '<section class="g-secao" id="g-secao-' + ent.id + '">' +
      '<div class="g-secao-topo"><h3>' + esc(ent.titulo) + '</h3>' +
      '<input type="search" class="g-busca" data-busca="' + ent.id + '" placeholder="Buscar…" aria-label="Buscar em ' + esc(ent.titulo) + '" value="' + esc(buscas[ent.id] || "") + '"></div>' +
      '<form class="g-form" data-form="' + ent.id + '">' +
      ent.campos.map(function (c) { return campoHTML(ent, c); }).join("") +
      '<div class="g-form-acoes"><button type="submit" class="g-btn" data-salvar="' + ent.id + '">' + esc(ent.botaoNovo) + "</button>" +
      '<button type="button" class="g-mini" data-cancelar="' + ent.id + '" hidden>Cancelar edição</button></div></form>' +
      '<div class="g-lista" data-lista="' + ent.id + '">' + listaHTML(ent) + "</div></section>";
  }

  function desenhar() {
    if (!logado()) { raiz.innerHTML = ""; return; }
    var cards = metricas().map(function (m) {
      return '<div class="g-card"><strong>' + m.valor + "</strong><span>" + esc(m.rotulo) + "</span></div>";
    }).join("");
    var prox = proximosItens();
    var proxHTML = prox.length ? prox.map(function (a) {
      return '<li><strong>' + esc(a.nome || "") + "</strong> — " + dataBR(a.data) +
        (a.hora ? " às " + esc(a.hora) : "") + (a.servico ? " · " + esc(a.servico) : "") +
        ' <span class="g-status g-status-' + esc(a.status || "") + '">' + esc(rotuloStatus(entidade(CFG.agendaId), a.status)) + "</span></li>";
    }).join("") : '<li class="g-vazio">Nenhum atendimento próximo cadastrado.</li>';
    raiz.innerHTML =
      '<div class="g-cabeca"><h2>' + esc(CFG.titulo) + "</h2><p>" + esc(CFG.subtitulo) + "</p></div>" +
      '<div class="g-cards">' + cards + "</div>" +
      '<section class="g-secao"><h3>Próximos atendimentos</h3><ul class="g-proximos">' + proxHTML + "</ul></section>" +
      CFG.entidades.map(secaoHTML).join("") +
      '<p class="g-nota">Demonstração: estes dados ficam salvos só neste aparelho (localStorage) e os itens marcados como “exemplo” são genéricos, pra você testar. Na versão de verdade, ficam no servidor.</p>';
    ligar();
  }

  function atualizarLista(entId) {
    var el = raiz.querySelector('[data-lista="' + entId + '"]');
    if (el) el.innerHTML = listaHTML(entidade(entId));
    ligarItens();
    /* métricas e próximos sem perder o foco da busca/formulário */
    var cards = raiz.querySelector(".g-cards");
    if (cards) cards.innerHTML = metricas().map(function (m) {
      return '<div class="g-card"><strong>' + m.valor + "</strong><span>" + esc(m.rotulo) + "</span></div>";
    }).join("");
  }

  function ligarItens() {
    raiz.querySelectorAll("[data-editar]").forEach(function (btn) {
      btn.onclick = function () {
        var p = btn.getAttribute("data-editar").split(":");
        var ent = entidade(p[0]);
        var item = dados[p[0]].filter(function (i) { return i.id === p[1]; })[0];
        if (!item) return;
        editando[p[0]] = p[1];
        var form = raiz.querySelector('[data-form="' + p[0] + '"]');
        ent.campos.forEach(function (c) { if (form.elements[c.key]) form.elements[c.key].value = item[c.key] || ""; });
        form.querySelector("[data-salvar]").textContent = "Salvar alterações";
        form.querySelector("[data-cancelar]").hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      };
    });
    raiz.querySelectorAll("[data-excluir]").forEach(function (btn) {
      btn.onclick = function () {
        var p = btn.getAttribute("data-excluir").split(":");
        var item = dados[p[0]].filter(function (i) { return i.id === p[1]; })[0];
        if (!window.confirm("Excluir “" + (item && item.nome || "") + "”?")) return;
        dados[p[0]] = dados[p[0]].filter(function (i) { return i.id !== p[1]; });
        persistir(p[0]);
        desenhar();
      };
    });
    raiz.querySelectorAll("[data-troca]").forEach(function (sel) {
      sel.onchange = function () {
        var p = sel.getAttribute("data-troca").split(":");
        dados[p[0]].forEach(function (i) { if (i.id === p[1]) i.status = sel.value; });
        persistir(p[0]);
        atualizarLista(p[0]);
      };
    });
  }

  function ligar() {
    raiz.querySelectorAll("[data-busca]").forEach(function (input) {
      input.oninput = function () {
        buscas[input.getAttribute("data-busca")] = input.value;
        atualizarLista(input.getAttribute("data-busca"));
      };
    });
    raiz.querySelectorAll("[data-form]").forEach(function (form) {
      var entId = form.getAttribute("data-form");
      var ent = entidade(entId);
      form.onsubmit = function (ev) {
        ev.preventDefault();
        var item = {};
        ent.campos.forEach(function (c) {
          item[c.key] = form.elements[c.key] ? String(form.elements[c.key].value).trim() : "";
        });
        if (editando[entId]) {
          dados[entId] = dados[entId].map(function (i) {
            return i.id === editando[entId] ? Object.assign({}, i, item, { exemplo: false }) : i;
          });
          delete editando[entId];
        } else {
          item.id = entId + "-" + Date.now();
          dados[entId].unshift(item);
        }
        persistir(entId);
        desenhar();
        var sec = document.getElementById("g-secao-" + entId);
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      var cancelar = form.querySelector("[data-cancelar]");
      if (cancelar) cancelar.onclick = function () { delete editando[entId]; desenhar(); };
    });
    ligarItens();
  }

  desenhar();
  /* login/logout acontecem no admin.js: redesenha quando a classe muda */
  new MutationObserver(desenhar).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
