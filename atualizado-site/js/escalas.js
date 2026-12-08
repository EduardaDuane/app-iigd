/* Cuida só da animação e dos botões numerados.
   Nomes, fotos e tarefas ficam no escalas.html. Não precisa mexer aqui. */
var palco = document.getElementById("palco");
var navpessoas = document.getElementById("navpessoas");
var abertura = document.querySelector(".abertura");
var extra = abertura ? 1 : 0;   // a abertura conta como a primeira tela
var reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
var pessoas = [].slice.call(document.querySelectorAll(".pessoa"));
var N = pessoas.length;

function limitar(v) { return Math.min(1, Math.max(0, v)); }

var partes = pessoas.map(function (pessoa, i) {
  var nome = pessoa.querySelector(".nomepessoa").textContent;
  var funcao = pessoa.querySelector(".funcao").textContent;

  var botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = String(i + 1);
  botao.setAttribute("aria-label", nome + ", " + funcao);
  botao.addEventListener("click", function () {
    var inicio = scrollY + palco.getBoundingClientRect().top;
    scrollTo({ top: inicio + (i + extra) * innerHeight + innerHeight * 0.45, behavior: reduzir ? "auto" : "smooth" });
  });
  navpessoas.appendChild(botao);

  return {
    pessoa: pessoa,
    foto: pessoa.querySelector(".fotopessoa"),
    card: pessoa.querySelector(".cardpessoa"),
    itens: [].slice.call(pessoa.querySelectorAll(".tarefas li")),
    botao: botao
  };
});

function desenhar() {
  var H = innerHeight;
  var total = N + extra;
  palco.style.height = ((total + 1) * H) + "px";
  var p = limitar(-palco.getBoundingClientRect().top / (palco.offsetHeight - H));
  var s = p * total;

  if (abertura) {                                     // abertura some ao rolar
    var xa = reduzir ? (s >= 1 ? 1 : 0) : limitar((s - 0.7) / 0.3);
    abertura.style.opacity = 1 - xa;
    abertura.style.visibility = xa >= 1 ? "hidden" : "visible";
    abertura.style.transform = reduzir ? "" : "translateY(" + (-30 * xa).toFixed(1) + "px)";
  }

  var atual = Math.min(N - 1, Math.floor(s - extra));

  partes.forEach(function (o, k) {
    var u = s - extra - k, ultimo = (k === N - 1);
    var e = limitar(u / 0.25);                       // entrada
    var x = ultimo ? 0 : limitar((u - 0.8) / 0.2);   // saída
    if (reduzir) { e = u >= 0 ? 1 : 0; x = (!ultimo && u > 1) ? 1 : 0; }
    var vis = (u < 0 || (u > 1.001 && !ultimo)) ? 0 : e * (1 - x);

    o.pessoa.style.visibility = vis > 0.01 ? "visible" : "hidden";
    o.pessoa.classList.toggle("ativo", vis > 0.5);

    o.foto.style.opacity = vis;                       // foto cresce
    o.foto.style.transform = reduzir ? "" : "scale(" + (0.78 + 0.22 * e + 0.06 * x).toFixed(3) + ")";

    o.card.style.opacity = vis;                       // card desliza
    o.card.style.transform = reduzir ? "" : "translateX(" + (((1 - e) * 70) - x * 50).toFixed(1) + "px)";

    o.itens.forEach(function (li, j) {                // tarefas aparecem uma a uma
      var a = reduzir ? (u >= 0.2 ? 1 : 0) : limitar((u - (0.28 + j * 0.14)) / 0.1);
      li.style.opacity = a * (1 - x);
      li.style.transform = reduzir ? "" : "translateY(" + ((1 - a) * 12).toFixed(1) + "px)";
    });

    o.botao.setAttribute("aria-current", atual === k ? "true" : "false");
  });
}

var pendente = false;
addEventListener("scroll", function () {
  if (!pendente) { pendente = true; requestAnimationFrame(function () { desenhar(); pendente = false; }); }
}, { passive: true });
addEventListener("resize", desenhar);
desenhar();
