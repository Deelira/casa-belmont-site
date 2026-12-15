# Casa Belmont — protótipo de página (modelo de exemplo)

Protótipo funcional da landing page da **Casa Belmont** (@geovanybelmont),
salão de beleza na Rua Padre Rolim, 423, Cajazeiras-PB — montado por
[Alisson Lira](https://alissonlira.com.br/) para apresentar pessoalmente em
13/12/2026, como parte do combo com a loja D'HOMEM. Publicado como modelo
em https://casa-belmont-exemplo.netlify.app (endereço gratuito de teste).

Identidade: premium marrom/preto com dourado, no clima do salão. Frase da
bio usada no hero: “Seu espaço de beleza e autocuidado.” Dados reais usados:
conta verificada, 56.347 seguidores, serviços (mechas/loiros, coloração,
corte, tratamento, unhas e workshops para profissionais), endereço e
WhatsApp de agendamento **wa.me/5583993703440** (do link da bio), com
mensagem pré-preenchida. Nenhum preço foi inventado — os serviços levam para
“consultar no WhatsApp”. Sem provador virtual (isso é da loja).

Os textos falam na voz do Alisson direto com o salão (“aqui você insere a
foto do resultado”), com faixa de apresentação do modelo no topo e crédito
“Página criada por Alisson Lira” no rodapé.

## O que tem na página

- Faixa de apresentação do modelo + topo fixo com monograma, menu e botão
  **Agendar**
- Hero premium com a frase da bio, botões de WhatsApp/resultados e dados
  reais (56 mil seguidores, @geovanybelmont verificado, endereço)
- **Serviços reais**: mechas & loiros, coloração, corte, tratamento, unhas e
  workshops para profissionais — cada um com link “Consultar no WhatsApp”
- **Vitrine viva (página da cliente)**: feed rolável de resultados com 4
  postagens de exemplo (ilustrações SVG próprias em marrom/preto/dourado,
  sem pessoas, marcadas como “Exemplo ilustrativo”), curtir e comentar sem
  login. A cliente **só visualiza**: nenhum login, botão de postar ou
  controle de administração aparece na página pública, e não há link
  visível para a administração
- **Administração separada (`admin.html`)**: página própria da equipe, só
  por endereço direto, com login para postar foto + legenda, excluir
  postagens próprias e prévia da vitrine
- Sobre (“cuidado, técnica e autenticidade”) com texto de partida para
  aprovação
- Endereço, WhatsApp de agendamento e Instagram; botão flutuante de
  agendamento; rodapé com crédito ao Alisson

Funciona offline: sem fontes, imagens ou scripts externos — as ilustrações
são SVG embutido e as fotos postadas ficam no navegador.

Login de demonstração: entregue pessoalmente pelo Alisson ao cliente.

- **Endereço do admin:** `admin.html` — publicado, fica
  https://casa-belmont-exemplo.netlify.app/admin.html (sem link na página
  da cliente; é para o Alisson apresentar direto à equipe do salão)
- **Login:** entregue pessoalmente pelo Alisson (não fica no repositório)

É só demonstração: postagens, agenda, clientes e serviços
curtidas e comentários ficam salvos **no navegador** (localStorage) do
aparelho onde foram feitos. Não é um login seguro nem compartilhado; em
produção isso vai para um servidor. A foto escolhida é reduzida no próprio
navegador antes de salvar, para não estourar o localStorage. Postagens
próprias podem ser excluídas estando logado.

## Como rodar

Site estático, sem build:

```bash
cd casa-belmont-landing
python3 -m http.server 8000
# depois abra http://localhost:8000
```

Depois abra http://localhost:8000 (cliente) e
http://localhost:8000/admin.html (administração). Abrir os arquivos direto
no navegador também funciona, mas servir por HTTP é o jeito mais fiel ao
site publicado — e garante que admin e cliente compartilhem o mesmo
armazenamento local.

## O que falta para virar produção

1. **Backend** — API simples para listar, criar e excluir posts (ex.: Flask
   ou Node, reaproveitando o padrão do painel da SL Presents). No código, o
   ponto de troca são as funções `carregarPosts`/`salvarPosts` em
   `assets/js/vitrine.js`.
2. **Banco de dados** — tabela de posts (foto, legenda, data) e interações.
3. **Armazenamento de imagens** — enviar a foto para um storage no servidor
   (ex.: Supabase Storage, Cloudinary ou disco do servidor), em vez de
   guardar em base64 no navegador.
4. **Login real** — autenticação no servidor, com senha só da equipe do
   salão, sessão segura e proteção das rotas de postar/excluir.
5. **Conteúdo real** — fotos reais do salão e dos resultados substituindo as
   ilustrações de exemplo, logo real se houver arquivo, textos revisados com
   o salão, horários de funcionamento se quiserem exibir.
6. **Domínio próprio + publicação** (opcional) — hospedagem estática
   (Netlify/GitHub Pages/Render) e domínio do salão apontando para ela.

## Estrutura

```
index.html                  página da cliente (só visualiza, curte, comenta)
admin.html                  administração separada (login, postar, excluir)
assets/css/style.css        estilos (mobile-first, premium marrom/preto/dourado)
assets/js/vitrine.js        vitrine pública: feed, curtir, comentar
Login de demonstração: entregue pessoalmente pelo Alisson ao cliente.
README.md                   este arquivo
```

## Central de novidades do painel

O sino no topo do `admin.html` mostra as melhorias para o dono do negócio, com selo de não lidas (estado guardado no navegador). Para anunciar uma melhoria nova, adicione um item no topo da lista `novidades` em `assets/js/novidades.js`, com um `id` novo e único, data, título, texto simples e `comoUsar`. O selo acende sozinho para quem ainda não viu.

## Agenda completa (15/12/2026)

`assets/js/nicho-plus.js` (página pública + painel, nas cores da identidade):
confirmação/lembrete WhatsApp com mensagem pronta no painel, lista de espera
pública quando lotar, avaliação pós-atendimento com aprovação no painel
(exemplo sinalizado, nenhum depoimento inventado), sinal Pix configurável
pela equipe (nenhuma chave vem preenchida), FAQ da primeira vez e ficha da
cliente com fórmula da cor + histórico de visitas. Demonstração em
localStorage; versão oficial pede backend.
