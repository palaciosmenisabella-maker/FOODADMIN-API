
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

if (!token || !usuario || usuario.role !== "administrador") {
    window.location.replace("login.html");
}

let paisEditando = null;

const imagenes = {
    "colombia": "colombia.jpg",
    "italia": "italia.jpg",
    "japón": "japon.jpg",
    "japon": "japon.jpg",
    "méxico": "mexico.jpg",
    "mexico": "mexico.jpg",
    "perú": "peru.jpg",
    "peru": "peru.jpg"
};

async function cargarPaises() {
    const lista = document.getElementById("listaPaises");
    lista.textContent = "Cargando países...";

    try {
        const respuesta = await fetch("/api/countries");
        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudieron cargar los países.");
        }

        lista.innerHTML = "";

        resultado.data.forEach(pais => {
            const elemento = document.createElement("div");

            const imagen = document.createElement("img");
            imagen.className = "imagen-producto";
            imagen.alt = `Bandera de ${pais.name}`;
            imagen.loading = "lazy";

            const nombre = pais.name.toLowerCase().trim();
            const archivo = imagenes[nombre];

            if (archivo) {
                imagen.src = `/imagenes/${archivo}`;
            } else if (pais.image) {
                imagen.src = pais.image;
            } else {
                imagen.style.display = "none";
            }

            imagen.onerror = () => {
                imagen.style.display = "none";
            };

            const titulo = document.createElement("h3");
            titulo.textContent = pais.name;

            const codigo = document.createElement("p");
            codigo.textContent = `Código: ${pais.code}`;

            const bandera = document.createElement("p");
            bandera.textContent = pais.flag || "";

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => editarPais(pais));

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", () => eliminarPais(pais._id));

            elemento.append(
                imagen,
                titulo,
                codigo,
                bandera,
                btnEditar,
                btnEliminar
            );

            lista.appendChild(elemento);
        });

    } catch (error) {
        lista.textContent = error.message;
    }
}

function editarPais(pais) {
    paisEditando = pais._id;

    document.getElementById("tituloFormularioPais").textContent = "Editar país";
    document.getElementById("nombrePais").value = pais.name;
    document.getElementById("codigoPais").value = pais.code;
    document.getElementById("banderaPais").value = pais.flag || "";
    document.getElementById("imagenPais").value = pais.image || "";

    document.getElementById("btnGuardarPais").textContent = "Actualizar país";
    document.getElementById("btnCancelarPais").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarPais(id) {
    const confirmar = confirm("¿Estás segura de que deseas eliminar este país?");

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/api/countries/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo eliminar el país.");
        }

        mostrarMensajePais(resultado.message);
        await cargarPaises();

    } catch (error) {
        mostrarMensajePais(error.message, true);
    }
}

document.getElementById("formPais").addEventListener("submit", async event => {
    event.preventDefault();

    const pais = {
        name: document.getElementById("nombrePais").value.trim(),
        code: document.getElementById("codigoPais").value.trim().toUpperCase(),
        flag: document.getElementById("banderaPais").value.trim(),
        image: document.getElementById("imagenPais").value.trim()
    };

    if (!pais.name || !pais.code) {
        mostrarMensajePais("El nombre y el código son obligatorios.", true);
        return;
    }

    const metodo = paisEditando ? "PUT" : "POST";

    const url = paisEditando
        ? `/api/countries/${paisEditando}`
        : "/api/countries";

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(pais)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo guardar el país.");
        }

        mostrarMensajePais(resultado.message);
        limpiarFormularioPais();
        await cargarPaises();

    } catch (error) {
        mostrarMensajePais(error.message, true);
    }
});

function limpiarFormularioPais() {
    document.getElementById("formPais").reset();

    paisEditando = null;

    document.getElementById("tituloFormularioPais").textContent = "Registrar país";
    document.getElementById("btnGuardarPais").textContent = "Guardar país";
    document.getElementById("btnCancelarPais").hidden = true;
}

function mostrarMensajePais(mensaje, error = false) {
    const elemento = document.getElementById("mensajePais");
    elemento.textContent = mensaje;
    elemento.style.color = error ? "#b83227" : "#287a3d";
}

document.getElementById("btnCancelarPais")
    .addEventListener("click", limpiarFormularioPais);

document.getElementById("btnCargarPaises")
    .addEventListener("click", cargarPaises);

cargarPaises();
