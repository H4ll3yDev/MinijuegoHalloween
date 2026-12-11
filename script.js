
/* DATOS */

let palabras = [];
let categoriaActual = "";
let palabraSecreta = "";
let pistaActual = "";
let letrasUsadas = [];
let fallos = 0;
let juegoTerminado = false;

const nombresCategoria = {
  monstruos: "Monstruos",
  objetos: "Objetos",
  lugares: "Lugares",
  peliculas: "Películas",
  animales: "Animales"
};

const maxFallos = 6;
const abecedario = "abcdefghijklmnñopqrstuvwxyz".split("");

/* ELEMENTOS DE LA PÁGINA */
const zonaPalabra = document.getElementById("word");
const zonaMensaje = document.getElementById("msg");
const zonaTeclado = document.getElementById("kb");
const zonaInfo = document.getElementById("info");
const botonNueva = document.getElementById("new-btn");
const partesMuneco = document.querySelectorAll("svg .p");
const zonaPista = document.getElementById("pista");
const botonPista = document.getElementById("pista-btn");
const zonaCategoria = document.getElementById("categoria");
const botonReglas = document.getElementById('reglas-btn');
const ventanaReglas = document.getElementById('ventana-reglas');
const botonCerrar = document.getElementById('cerrar-reglas');


/* CARGAR JSON */
async function cargarPalabras() {
  try {
    const respuesta = await fetch("./palabras.json");
    if (!respuesta.ok) {
      throw new Error("No se pudo cargar palabras.json");
    }

    const { lista } = await respuesta.json();

    // Convertir todas las categorías en una sola lista.
    // Admite tanto objetos como palabras en formato de texto.
    palabras = lista.map((item) =>
      typeof item === "string" ?
        {
          palabra: item,
          categoria: categoria,
          pista: ""
        } :
        {
          palabra: item.palabra,
          categoria: item.categoria || categoria,
          pista: item.pista || ""
        }
    )

    if (palabras.length === 0)
      throw new Error("El JSON no contiene palabras.");

    nuevaPartida();

  } catch (error) {
    console.error("Error al cargar las palabras:", error);

    zonaMensaje.textContent =
      "No se pudieron cargar las palabras. Comprueba palabras.json y ejecuta la página con un servidor local.";

    zonaMensaje.className = "lose";
  }
}

// Abrir las reglas
botonReglas.addEventListener('click', () => {
    ventanaReglas.hidden = false;
});

// Cerrar las reglas
botonCerrar.addEventListener('click', () => {
    ventanaReglas.hidden = true;
});

/* NUEVA PARTIDA */
function nuevaPartida() {
  if (!palabras.length)
    return;

  const posicion = Math.floor(Math.random() * palabras.length);
  const elegida = palabras[posicion];

  palabraSecreta = elegida.palabra.toLowerCase();
  categoriaActual = elegida.categoria;
  pistaActual = elegida.pista;
  // Mostrar la categoría en el HTML.
  zonaCategoria.textContent = nombresCategoria[categoriaActual] || categoriaActual;

  zonaPista.textContent = "";
  zonaPista.hidden = true;

  letrasUsadas = [];
  fallos = 0;
  juegoTerminado = false;

  zonaMensaje.textContent = "";
  zonaMensaje.className = "";

  crearTeclado();
  actualizarPantalla();
}


/* CREAR TECLADO */

function crearTeclado() {
  zonaTeclado.innerHTML = "";
  for (const letra of abecedario) {
    const boton = document.createElement("button");

    boton.textContent = letra;
    boton.dataset.letra = letra;

    boton.addEventListener("click", () => {
      jugarLetra(letra);
    });

    zonaTeclado.appendChild(boton);
  }
}

/* JUGAR UNA LETRA */

function jugarLetra(letra) {
  if (juegoTerminado || letrasUsadas.includes(letra)) {
    return;
  }
  letrasUsadas.push(letra);
  const boton = zonaTeclado.querySelector(
    '[data-letra="' + letra + '"]'
  );
  if (boton) {
    boton.disabled = true;
  }
  if (palabraSecreta.includes(letra)) {
    if (boton) boton.className = "ok";
  } else {
    if (boton) boton.className = "no";
    fallos++;
  }
  comprobarFinal();
  actualizarPantalla();
}

/*  COMPROBAR FINAL */

function comprobarFinal() {
  if (haGanado()) {
    juegoTerminado = true;
    zonaMensaje.textContent = "¡Ganaste!";
    zonaMensaje.className = "win";
  } else if (fallos >= maxFallos) {
    juegoTerminado = true;
    zonaMensaje.textContent =
      "Perdiste. La palabra era «" + palabraSecreta + "».";
    zonaMensaje.className = "lose";
  }
}

function haGanado() {
  for (const letra of palabraSecreta) {
    if (letra === " ") continue;
    if (!letrasUsadas.includes(letra)) {
      return false;
    }
  }
  return true;
}

/* ACTUALIZAR PANTALLA */

function actualizarPantalla() {
  let html = "";
  const palabrasSeparadas = palabraSecreta.split(" ");
  for (const palabra of palabrasSeparadas) {
    html += '<div class="fila-palabra">';
    for (const letra of palabra) {
      const adivinada = letrasUsadas.includes(letra);
      if (adivinada) {
        html += '<span class="l">' + letra + '</span>';
      } else if (juegoTerminado) {
        html += '<span class="l miss">' + letra + '</span>';
      } else {
        html += '<span class="l"></span>';
      }
    }
    html += '</div>';
  }
  zonaPalabra.innerHTML = html;
  // Dibujar las partes del muñeco.
  partesMuneco.forEach((parte, i) => {
    parte.classList.toggle("on", i < fallos);
  });
  // Mostrar los intentos restantes.
  zonaInfo.textContent =
    "Intentos restantes: " + (maxFallos - fallos);
}

/* Eventos */
// Permitir jugar con el teclado físico.
document.addEventListener("keydown", (evento) => {
  const tecla = evento.key.toLowerCase();
  if (abecedario.includes(tecla)) {
    jugarLetra(tecla);
  }
});

// Mostrar la pista al pulsar el botón.
botonPista.addEventListener("click", () => {
  if (fallos >= 3) {
    zonaPista.hidden = true;
    if (pistaActual) {
      zonaPista.textContent = "Pista: " + pistaActual;
    } else {
      zonaPista.textContent =
        "Categoría: " +
        (nombresCategoria[categoriaActual] || categoriaActual);
    }
  }

  zonaPista.hidden = false;
});


// Botón para empezar una nueva partida.
botonNueva.addEventListener("click", nuevaPartida);

// Cargar las palabras e iniciar el juego.
cargarPalabras();
