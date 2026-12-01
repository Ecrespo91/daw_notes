/* ====== Resumen examen 1 · navegación común ======
   Cada página de asignatura solo tiene <main> con <section class="tema" id=".."><h2>..</h2>.
   Este script crea la barra de asignaturas, el índice lateral y el modo oscuro. */
(function () {
  var SUBJECTS = [
    { id: "si", name: "Sistemas Informáticos", dir: "Sistemas Informaticos", icon: "🖥️" },
    { id: "bd", name: "Bases de Datos", dir: "Bases de Datos", icon: "🗄️" },
    { id: "pr", name: "Programación", dir: "Programacion", icon: "☕" },
    { id: "lm", name: "Lenguaje de Marcas", dir: "Lenguaje de Marcas", icon: "🏷️" },
    { id: "ed", name: "Entornos de Desarrollo", dir: "Entornos de Desarrollo", icon: "🛠️" }
  ];
  window.RESUMEN_SUBJECTS = SUBJECTS;

  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }

  // tema claro / oscuro
  var theme = store("resumen-theme");
  if (theme) document.documentElement.setAttribute("data-theme", theme);
  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store("resumen-theme", next);
  }

  var body = document.body;
  var subj = body.getAttribute("data-subj");
  var root = subj ? "../" : "";
  var esc = function (s) { return encodeURI(s); };

  // barra superior
  var top = document.createElement("header");
  top.className = "topbar";
  top.innerHTML =
    (subj ? '<button class="iconbtn menu-btn" aria-label="Índice">☰</button>' : "") +
    '<a class="home" href="' + root + 'index.html">📚 Resumen 1ª Ev.</a>' +
    '<nav class="subjects">' + SUBJECTS.map(function (s) {
      return '<a href="' + root + esc(s.dir) + '/index.html" class="' + (s.id === subj ? "on" : "") +
        '" style="--subj:var(--c-' + s.id + ')">' + s.icon + " " + s.name + "</a>";
    }).join("") + "</nav>" +
    '<button class="iconbtn theme-btn" title="Modo claro / oscuro">🌓</button>';
  body.insertBefore(top, body.firstChild);
  top.querySelector(".theme-btn").onclick = toggleTheme;

  if (!subj) return; // portada: el resto lo hace la propia página

  document.documentElement.style.setProperty("--subj", "var(--c-" + subj + ")");
  var main = document.querySelector("main");
  var layout = document.createElement("div");
  layout.className = "layout";
  var side = document.createElement("aside");
  side.className = "sidebar";
  main.parentNode.insertBefore(layout, main);
  layout.appendChild(side);
  layout.appendChild(main);

  var temas = [].slice.call(document.querySelectorAll("section.tema"));

  // Índice agrupado por unidad (data-unit). La numeración vuelve a 1 en cada unidad;
  // los temas sin número (p. ej. «⭐ Especial») se quedan sin número.
  var units = [], lastUnit = null, n = 0, items = "";
  var NUM = /^\s*\d+\.\s*/;
  var perUnit = {};   // cuántos temas numerados tiene cada unidad (si solo 1, no se numera)
  temas.forEach(function (t) {
    var u = t.getAttribute("data-unit") || "";
    var l = t.getAttribute("data-short") || t.querySelector("h2").textContent;
    if (NUM.test(l)) perUnit[u] = (perUnit[u] || 0) + 1;
  });
  temas.forEach(function (t) {
    var unit = t.getAttribute("data-unit") || "";
    if (unit !== lastUnit) {
      lastUnit = unit; n = 0;
      units.push({ name: unit, first: t.id });
      if (unit) items += '<div class="grp">📄 ' + unit + "</div>";
    }
    var h = t.querySelector("h2");
    var label = t.getAttribute("data-short") || h.textContent;
    if (NUM.test(label)) {
      n++;
      var pre = perUnit[unit] > 1 ? n + ". " : "";
      label = pre + label.replace(NUM, "");
      var tn = h.firstChild;
      if (tn && tn.nodeType === 3 && NUM.test(tn.nodeValue)) tn.nodeValue = tn.nodeValue.replace(NUM, pre);
    }
    items += '<a class="sub" href="#' + t.id + '" data-id="' + t.id + '"><span class="dot"></span>' + label + "</a>";
  });
  side.innerHTML = "<h3>Temas</h3>" + items;

  // Los chips de la cabecera son las mismas unidades del índice y llevan a su primer tema
  var chips = document.querySelector(".hero .chips");
  if (chips && units.length && units[0].name) {
    chips.innerHTML = units.map(function (u) {
      return '<a href="#' + u.first + '">📄 ' + u.name + "</a>";
    }).join("");
  }

  // resaltar el tema visible
  var links = side.querySelectorAll("a[data-id]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("data-id") === e.target.id); });
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    temas.forEach(function (t) { io.observe(t); });
  }

  // menú móvil
  var mb = top.querySelector(".menu-btn");
  mb.onclick = function () { body.classList.toggle("nav-open"); };
  side.addEventListener("click", function (e) { if (e.target.closest("a")) body.classList.remove("nav-open"); });
})();
