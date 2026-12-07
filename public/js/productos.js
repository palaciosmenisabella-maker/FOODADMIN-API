
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario") || "null");

if (!token || !usuario || usuario.role !== "administrador") {
    window.location.replace("login.html");
}

let productoEditando = null;

const imagenes = {
    "ajiaco santafereño": "ajiaco.jpg",
    "bandeja paisa": "bandeja.jpg",
    "ceviche": "ceviche.jpg",
    "chicha morada": "chicha.jpg",
    "churros": "churros.jpg",
    "empanadas": "empanadas.jpg",
    "guacamole con totopos": "guacamole.jpg",
    "gyozas": "gyozas.jpg",
    "lasaña boloñesa": "lasana.jpg",
    "limonada de coco": "limonada.jpg",
    "lomo saltado": "lomo.jpg",
    "pizza margarita": "pizza.jpg",
    "pozole rojo": "pozole.jpg",
    "ramen tonkotsu": "ramen.jpg",
    "tacos al pastor": "tacos.jpg",
    "tiramisú": "tiramisu.jpg",
    "té matcha": "matcha.jpg"
};

async function cargarOpciones() {
    try {
        const [respuestaPaises, respuestaCategorias] = await Promise.all([
            fetch("/api/countries"),
            fetch("/api/categories")
        ]);

        const paises = await respuestaPaises.json();
        const categorias = await respuestaCategorias.json();

        if (!respuestaPaises.ok || !paises.success ||
            !respuestaCategorias.ok || !categorias.success) {
            throw new Error("No se pudieron cargar países y categorías.");
        }

        const selectPais = document.getElementById("paisProducto");
        const selectCategoria = document.getElementById("categoriaProducto");

        paises.data.forEach(pais => {
            const opcion = document.createElement("option");
            opcion.value = pais._id;
            opcion.textContent = pais.name;
            selectPais.appendChild(opcion);
        });

        categorias.data.forEach(categoria => {
            const opcion = document.createElement("option");
            opcion.value = categoria._id;
            opcion.textContent = categoria.name;
            selectCategoria.appendChild(opcion);
        });

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

async function cargarProductos() {
    const lista = document.getElementById("listaProductos");
    lista.textContent = "Cargando productos...";

    try {
        const respuesta = await fetch("/api/products");
        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudieron cargar los productos.");
        }

        lista.innerHTML = "";

        resultado.data.forEach(producto => {
            const elemento = document.createElement("div");

            const imagen = document.createElement("img");
            imagen.className = "imagen-producto";
            imagen.alt = producto.name;

            const nombre = producto.name.toLowerCase().trim();
            const archivo = imagenes[nombre];

            if (archivo) {
                imagen.src = `/imagenes/${archivo}`;
            } else if (producto.image) {
                imagen.src = producto.image;
            } else {
                imagen.style.display = "none";
            }

            imagen.onerror = () => {
                imagen.style.display = "none";
            };

            const titulo = document.createElement("h3");
            titulo.textContent = producto.name;

            const descripcion = document.createElement("p");
            descripcion.textContent = producto.description || "Sin descripción";

            const precio = document.createElement("p");
            precio.textContent = `Precio: $${producto.price}`;

            const pais = document.createElement("p");
            pais.textContent = `País: ${producto.country?.name || "No especificado"}`;

            const categoria = document.createElement("p");
            categoria.textContent = `Categoría: ${producto.category?.name || "No especificada"}`;

            const disponibilidad = document.createElement("p");
            disponibilidad.textContent = producto.available
                ? "Disponible"
                : "No disponible";

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => editarProducto(producto));

            const btnEliminar = document.createElement("button");
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", () => eliminarProducto(producto._id));

            elemento.append(
                imagen, titulo, descripcion, precio,
                pais, categoria, disponibilidad,
                btnEditar, btnEliminar
            );

            lista.appendChild(elemento);
        });

    } catch (error) {
        lista.textContent = error.message;
    }
}

function editarProducto(producto) {
    productoEditando = producto._id;

    document.getElementById("tituloFormulario").textContent = "Editar producto";
    document.getElementById("nombreProducto").value = producto.name;
    document.getElementById("descripcionProducto").value = producto.description || "";
    document.getElementById("precioProducto").value = producto.price;
    document.getElementById("imagenProducto").value = producto.image || "";
    document.getElementById("paisProducto").value = producto.country?._id || producto.country || "";
    document.getElementById("categoriaProducto").value = producto.category?._id || producto.category || "";
    document.getElementById("disponibleProducto").checked = producto.available;

    document.getElementById("btnGuardar").textContent = "Actualizar producto";
    document.getElementById("btnCancelar").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarProducto(id) {
    const confirmar = confirm("¿Estás segura de que deseas eliminar este producto?");

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/api/products/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo eliminar el producto.");
        }

        mostrarMensaje("Producto eliminado correctamente.");
        await cargarProductos();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

document.getElementById("formProducto").addEventListener("submit", async event => {
    event.preventDefault();

    const producto = {
        name: document.getElementById("nombreProducto").value.trim(),
        description: document.getElementById("descripcionProducto").value.trim(),
        price: Number(document.getElementById("precioProducto").value),
        image: document.getElementById("imagenProducto").value.trim(),
        country: document.getElementById("paisProducto").value,
        category: document.getElementById("categoriaProducto").value,
        available: document.getElementById("disponibleProducto").checked
    };

    if (!producto.name || !producto.country || !producto.category ||
        !Number.isFinite(producto.price) || producto.price < 0) {
        mostrarMensaje("Completa los campos obligatorios correctamente.", true);
        return;
    }

    const metodo = productoEditando ? "PUT" : "POST";
    const url = productoEditando
        ? `/api/products/${productoEditando}`
        : "/api/products";

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(producto)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo guardar el producto.");
        }

        mostrarMensaje(resultado.message || "Producto guardado correctamente.");

        limpiarFormulario();
        await cargarProductos();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
});

function limpiarFormulario() {
    document.getElementById("formProducto").reset();
    document.getElementById("disponibleProducto").checked = true;

    productoEditando = null;

    document.getElementById("tituloFormulario").textContent = "Registrar producto";
    document.getElementById("btnGuardar").textContent = "Guardar producto";
    document.getElementById("btnCancelar").hidden = true;
}

function mostrarMensaje(mensaje, error = false) {
    const elemento = document.getElementById("mensajeProducto");
    elemento.textContent = mensaje;
    elemento.style.color = error ? "#b83227" : "#287a3d";
}

document.getElementById("btnCancelar").addEventListener("click", limpiarFormulario);
document.getElementById("btnCargar").addEventListener("click", cargarProductos);

async function iniciarProductos() {
    await cargarOpciones();
    await cargarProductos();
}

iniciarProductos();
