/* =========================================================
   Regalito para mamita Tere — lógica de la historia
   JavaScript sencillo, sin librerías.
   ========================================================= */
(function () {
  "use strict";

  var DURACION_SALIDA = 700; // ms, igual que la transición en CSS
  var cambiando = false;
  var intervaloCorazones = null;
  var reducirMovimiento = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Precarga de todas las ilustraciones para que aparezcan sin demora */
  function precargarImagenes() {
    var imagenes = document.querySelectorAll(".pantalla img");
    imagenes.forEach(function (img) {
      var copia = new Image();
      copia.src = img.getAttribute("src");
    });
  }

  /* Pasa de una pantalla a otra con una transición suave */
  function irA(idDestino) {
    if (cambiando) return;
    var actual = document.querySelector(".pantalla.activa");
    var destino = document.getElementById(idDestino);
    if (!destino || destino === actual) return;

    cambiando = true;

    if (actual && actual.classList.contains("final")) {
      detenerCorazones(actual.querySelector(".corazones-flotantes"));
    }

    if (actual) {
      actual.classList.add("saliendo");
      actual.classList.remove("activa");
    }

    setTimeout(function () {
      if (actual) actual.classList.remove("saliendo");
      destino.scrollTop = 0;
      destino.classList.add("activa");

      // Lleva el foco al nuevo contenido (ayuda a lectores de pantalla)
      var titulo = destino.querySelector("h1, h2, .mensaje");
      if (titulo) {
        titulo.setAttribute("tabindex", "-1");
        titulo.focus({ preventScroll: true });
      }

      if (destino.classList.contains("final")) {
        iniciarCorazones(destino.querySelector(".corazones-flotantes"));
      }

      setTimeout(function () { cambiando = false; }, 400);
    }, actual ? DURACION_SALIDA : 0);
  }

  /* Efecto de onda suave al tocar el botón */
  function crearOnda(boton, evento) {
    var rect = boton.getBoundingClientRect();
    var tam = Math.max(rect.width, rect.height);
    var onda = document.createElement("span");
    var x = (evento && evento.clientX ? evento.clientX : rect.left + rect.width / 2) - rect.left - tam / 2;
    var y = (evento && evento.clientY ? evento.clientY : rect.top + rect.height / 2) - rect.top - tam / 2;
    onda.className = "onda";
    onda.style.width = onda.style.height = tam + "px";
    onda.style.left = x + "px";
    onda.style.top = y + "px";
    boton.appendChild(onda);
    setTimeout(function () { onda.remove(); }, 650);
  }

  /* Corazones, flores y estrellitas que suben lentamente en la escena final */
  function crearCorazon(contenedor) {
    var tipos = ["tipo-corazon", "tipo-corazon", "tipo-intenso", "tipo-flor", "tipo-estrella"];
    var el = document.createElement("span");
    var tam = 16 + Math.random() * 22;
    var duracion = 9 + Math.random() * 6;

    el.className = "corazon-flotante " + tipos[Math.floor(Math.random() * tipos.length)];
    // Suben por los costados para no tapar los textos
    var lado = Math.random() < 0.5 ? Math.random() * 18 : 78 + Math.random() * 18;
    el.style.left = lado + "%";
    el.style.width = el.style.height = tam + "px";
    el.style.animationDuration = duracion + "s";
    el.style.setProperty("--vaiven", ((Math.random() * 60) - 30) + "px");

    contenedor.appendChild(el);
    setTimeout(function () { el.remove(); }, duracion * 1000 + 200);
  }

  function iniciarCorazones(contenedor) {
    if (!contenedor || reducirMovimiento || intervaloCorazones) return;

    // Un primer grupito escalonado, y luego uno cada cierto tiempo (sin recargar)
    for (var i = 0; i < 6; i++) {
      setTimeout(function () { crearCorazon(contenedor); }, 400 + i * 550);
    }
    intervaloCorazones = setInterval(function () {
      if (document.hidden) return;
      if (contenedor.childElementCount < 16) crearCorazon(contenedor);
    }, 1300);
  }

  function detenerCorazones(contenedor) {
    if (intervaloCorazones) clearInterval(intervaloCorazones);
    intervaloCorazones = null;
    if (contenedor) setTimeout(function () { contenedor.innerHTML = ""; }, DURACION_SALIDA);
  }

  /* Conecta los botones */
  function conectarBotones() {
    document.querySelectorAll("[data-siguiente]").forEach(function (boton) {
      boton.addEventListener("click", function (evento) {
        // Evita toques mientras el botón todavía está apareciendo
        if (parseFloat(getComputedStyle(boton).opacity) < 0.5) return;

        crearOnda(boton, evento);
        boton.classList.add("presionado");
        setTimeout(function () { boton.classList.remove("presionado"); }, 180);

        var destino = boton.getAttribute("data-siguiente");
        setTimeout(function () { irA(destino); }, 220);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    precargarImagenes();
    conectarBotones();
  });
})();
