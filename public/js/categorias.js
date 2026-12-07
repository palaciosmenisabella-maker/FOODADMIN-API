
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

if (!token || !usuario || usuario.role !== "administrador") {
    window.location.replace("login.html");
}

let categoriaEditando = null;

const imagenes = {
    "bebidas": "bebidas.jpg",
    "entradas": "entradas.jpg",
    "platos fuertes": "platos.jpg",
    "postres": "postres.jpg",
    "sopas": "sopas.jpg"
};

async function cargarCategorias() {
    const lista = document.getElementById("listaCategorias");
    lista.textContent = "Cargando categorías...";

    try {
        const respuesta = await fetch("/api/categories");
        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudieron cargar las categorías.");
        }

        lista.innerHTML = "";

        resultado.data.forEach(categoria => {
            const elemento = document.createElement("div");

            const imagen = document.createElement("img");
            imagen.className = "imagen-producto";
            imagen.alt = categoria.name;
            imagen.loading = "lazy";

            const nombre = categoria.name.toLowerCase().trim();
            const archivo = imagenes[nombre];

            if (archivo) {
                imagen.src = `/imagenes/${archivo}`;
            } else if (categoria.image) {
                imagen.src = categoria.image;
            } else {
                imagen.style.display = "none";
            }

            imagen.onerror = () => {
                imagen.style.display = "none";
            };

            const titulo = document.createElement("h3");
            titulo.textContent = categoria.name;

            const descripcion = document.createElement("p");
            descripcion.textContent = categoria.description || "Sin descripción";

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => editarCategoria(categoria));

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", () => eliminarCategoria(categoria._id));

            elemento.append(
                imagen,
                titulo,
                descripcion,
                btnEditar,
                btnEliminar
            );

            lista.appendChild(elemento);
        });

    } catch (error) {
        lista.textContent = error.message;
    }
}

function editarCategoria(categoria) {
    categoriaEditando = categoria._id;

    document.getElementById("tituloFormularioCategoria").textContent = "Editar categoría";
    document.getElementById("nombreCategoria").value = categoria.name;
    document.getElementById("descripcionCategoria").value = categoria.description || "";
    document.getElementById("imagenCategoria").value = categoria.image || "";

    document.getElementById("btnGuardarCategoria").textContent = "Actualizar categoría";
    document.getElementById("btnCancelarCategoria").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarCategoria(id) {
    const confirmar = confirm(
        "¿Estás segura de que deseas eliminar esta categoría?"
    );

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/api/categories/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo eliminar la categoría.");
        }

        mostrarMensajeCategoria(resultado.message);
        await cargarCategorias();

    } catch (error) {
        mostrarMensajeCategoria(error.message, true);
    }
}

document.getElementById("formCategoria").addEventListener("submit", async event => {
    event.preventDefault();

    const categoria = {
        name: document.getElementById("nombreCategoria").value.trim(),
        description: document.getElementById("descripcionCategoria").value.trim(),
        image: document.getElementById("imagenCategoria").value.trim()
    };

    if (!categoria.name) {
        mostrarMensajeCategoria("El nombre es obligatorio.", true);
        return;
    }

    const metodo = categoriaEditando ? "PUT" : "POST";

    const url = categoriaEditando
        ? `/api/categories/${categoriaEditando}`
        : "/api/categories";

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(categoria)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo guardar la categoría.");
        }

        mostrarMensajeCategoria(resultado.message);
        limpiarFormularioCategoria();
        await cargarCategorias();

    } catch (error) {
        mostrarMensajeCategoria(error.message, true);
    }
});

function limpiarFormularioCategoria() {
    document.getElementById("formCategoria").reset();

    categoriaEditando = null;

    document.getElementById("tituloFormularioCategoria").textContent = "Registrar categoría";
    document.getElementById("btnGuardarCategoria").textContent = "Guardar categoría";
    document.getElementById("btnCancelarCategoria").hidden = true;
}

function mostrarMensajeCategoria(mensaje, error = false) {
    const elemento = document.getElementById("mensajeCategoria");
    elemento.textContent = mensaje;
    elemento.style.color = error ? "#b83227" : "#287a3d";
}

document.getElementById("btnCancelarCategoria")
    .addEventListener("click", limpiarFormularioCategoria);

document.getElementById("btnCargarCategorias")
    .addEventListener("click", cargarCategorias);

cargarCategorias();
