/* ============================================================
   USUÁRIO
   Por enquanto o nome é fixo. Quando existir login, estes dados
   virão do cadastro da pessoa (id e nome).
   ============================================================ */
var USUARIO = { id: "elena", nome: "Elena" };

/* ============================================================
   CAMADA DE DADOS
   Hoje as tarefas ficam salvas só neste navegador (localStorage).
   Quando houver banco de dados, só estas duas funções mudam:
   carregar() busca as tarefas do USUARIO.id e salvar() grava.
   ============================================================ */
var CHAVE = "minha-escala-" + USUARIO.id;

var EXEMPLO = [
  { id: "t1", texto: "Criação do card de sexta-feira", dia: "Qui", status: "fazer" },
  { id: "t2", texto: "Postagem das fotos do culto", dia: "Dom", status: "fazer" },
  { id: "t3", texto: "Subir os vídeos para o Drive", dia: "Seg", status: "fazer" }
];

function carregar() {
  try {
    var t = localStorage.getItem(CHAVE);
    if (t) return JSON.parse(t);
  } catch (e) {}
  return EXEMPLO.slice();
}

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(tarefas)); } catch (e) {}
}

/* ============================================================
   QUADRO
   ============================================================ */
var COLUNAS = [
  { status: "fazer",  titulo: "A fazer" },
  { status: "fazendo", titulo: "Fazendo" },
  { status: "feito",  titulo: "Feito" }
];
var DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

var tarefas = carregar();
var quadro = document.getElementById("quadro");
var listas = {};
var contagens = {};

function el(tag, cls, txt) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

document.getElementById("saudacao").textContent =
  "Olá, " + USUARIO.nome + "! Organize o que você vai fazer nesta semana.";

COLUNAS.forEach(function (c, i) {
  var coluna = el("section", "coluna");
  coluna.dataset.status = c.status;

  var titulo = el("h3", "titulocoluna", c.titulo + " ");
  var contagem = el("span", "contagem", "0");
  titulo.appendChild(contagem);
  contagens[c.status] = contagem;

  var lista = el("div", "listatarefas");
  listas[c.status] = lista;

  // soltar cartões nesta coluna
  coluna.addEventListener("dragover", function (ev) { ev.preventDefault(); coluna.classList.add("sobre"); });
  coluna.addEventListener("dragleave", function (ev) { if (!coluna.contains(ev.relatedTarget)) coluna.classList.remove("sobre"); });
  coluna.addEventListener("drop", function (ev) {
    ev.preventDefault();
    coluna.classList.remove("sobre");
    var id = ev.dataTransfer.getData("text/plain");
    mover(id, c.status);
  });

  // formulário para nova tarefa
  var form = el("form", "formtarefa");
  var campo = el("input", "campotarefa");
  campo.type = "text"; campo.maxLength = 80; campo.required = true;
  campo.placeholder = "Nova tarefa";
  campo.setAttribute("aria-label", "Nova tarefa em " + c.titulo);
  var dia = el("select", "campodia");
  dia.setAttribute("aria-label", "Dia da tarefa");
  var semdia = el("option", null, "Sem dia"); semdia.value = ""; dia.appendChild(semdia);
  DIAS.forEach(function (d) { var o = el("option", null, d); o.value = d; dia.appendChild(o); });
  var btn = el("button", "btnadicionar", "Adicionar"); btn.type = "submit";
  form.appendChild(campo); form.appendChild(dia); form.appendChild(btn);
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var texto = campo.value.trim();
    if (!texto) return;
    tarefas.push({ id: "t" + Date.now() + Math.floor(Math.random() * 1000), texto: texto, dia: dia.value, status: c.status });
    campo.value = "";
    salvar(); desenhar();
  });

  coluna.appendChild(titulo); coluna.appendChild(lista); coluna.appendChild(form);
  quadro.appendChild(coluna);
});

function mover(id, status) {
  tarefas.forEach(function (t) { if (t.id === id) t.status = status; });
  salvar(); desenhar();
}

function remover(id) {
  tarefas = tarefas.filter(function (t) { return t.id !== id; });
  salvar(); desenhar();
}

function criarCard(t) {
  var card = el("div", "cardtarefa");
  card.draggable = true;
  card.addEventListener("dragstart", function (ev) {
    ev.dataTransfer.setData("text/plain", t.id);
    ev.dataTransfer.effectAllowed = "move";
    card.classList.add("arrastando");
  });
  card.addEventListener("dragend", function () {
    card.classList.remove("arrastando");
    [].forEach.call(document.querySelectorAll(".coluna.sobre"), function (c) { c.classList.remove("sobre"); });
  });

  card.appendChild(el("p", "textotarefa", t.texto));

  var rodape = el("div", "rodapetarefa");
  rodape.appendChild(el("span", "diatarefa", t.dia || "Sem dia"));

  var acoes = el("div", "acoestarefa");
  var pos = COLUNAS.findIndex(function (c) { return c.status === t.status; });
  function botao(txt, rotulo, fn) {
    var b = el("button", "btnmini", txt);
    b.type = "button"; b.setAttribute("aria-label", rotulo); b.title = rotulo;
    b.addEventListener("click", fn);
    acoes.appendChild(b);
  }
  if (pos > 0) botao("←", "Mover para " + COLUNAS[pos - 1].titulo, function () { mover(t.id, COLUNAS[pos - 1].status); });
  if (pos < COLUNAS.length - 1) botao("→", "Mover para " + COLUNAS[pos + 1].titulo, function () { mover(t.id, COLUNAS[pos + 1].status); });
  botao("✕", "Apagar tarefa", function () { remover(t.id); });

  rodape.appendChild(acoes);
  card.appendChild(rodape);
  return card;
}

function desenhar() {
  COLUNAS.forEach(function (c) {
    var lista = listas[c.status];
    lista.textContent = "";
    var doGrupo = tarefas.filter(function (t) { return t.status === c.status; });
    doGrupo.forEach(function (t) { lista.appendChild(criarCard(t)); });
    contagens[c.status].textContent = String(doGrupo.length);
  });
  var feitas = tarefas.filter(function (t) { return t.status === "feito"; }).length;
  var total = tarefas.length;
  document.getElementById("textoresumo").textContent =
    total ? feitas + " de " + total + " tarefas concluídas" : "Nenhuma tarefa ainda. Adicione a primeira.";
  document.getElementById("barra").style.width = total ? Math.round(feitas / total * 100) + "%" : "0";
}

desenhar();
