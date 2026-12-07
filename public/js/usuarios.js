
function obtenerUsuarioActual() {
    try {
        return JSON.parse(localStorage.getItem("usuario") || "null");
    } catch (error) {
        return null;
    }
}

function verificarAcceso() {
    const token = localStorage.getItem("token");
    const usuario = obtenerUsuarioActual();

    if (!token || !usuario || usuario.role !== "administrador") {
        window.location.replace("login.html");
        return false;
    }

    return true;
}

window.addEventListener("pageshow", verificarAcceso);

let usuarioEditando = null;

async function cargarUsuarios() {
    if (!verificarAcceso()) return;

    const lista = document.getElementById("listaUsuarios");
    const token = localStorage.getItem("token");

    lista.textContent = "Cargando usuarios...";

    try {
        const respuesta = await fetch("/api/users", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudieron cargar los usuarios.");
        }

        lista.innerHTML = "";

        const usuarioActual = obtenerUsuarioActual();
        const idActual = usuarioActual?._id || usuarioActual?.id;

        resultado.data.forEach(usuario => {
            const elemento = document.createElement("div");

            const iniciales = document.createElement("div");
            iniciales.textContent = usuario.name
                .split(" ")
                .map(nombre => nombre.charAt(0))
                .slice(0, 2)
                .join("")
                .toUpperCase();

            iniciales.style.width = "55px";
            iniciales.style.height = "55px";
            iniciales.style.borderRadius = "50%";
            iniciales.style.background = "#b83227";
            iniciales.style.color = "white";
            iniciales.style.display = "flex";
            iniciales.style.alignItems = "center";
            iniciales.style.justifyContent = "center";
            iniciales.style.fontWeight = "bold";
            iniciales.style.fontSize = "20px";
            iniciales.style.marginBottom = "15px";

            const titulo = document.createElement("h3");
            titulo.textContent = usuario.name;

            const correo = document.createElement("p");
            correo.textContent = `Correo: ${usuario.email}`;

            const telefono = document.createElement("p");
            telefono.textContent = `Teléfono: ${usuario.phone || "No registrado"}`;

            const rol = document.createElement("p");
            rol.textContent = `Rol: ${usuario.role}`;

            const btnEditar = document.createElement("button");
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => editarUsuario(usuario));

            elemento.append(
                iniciales,
                titulo,
                correo,
                telefono,
                rol,
                btnEditar
            );

            const esUsuarioActual =
                idActual && String(usuario._id) === String(idActual);

            if (!esUsuarioActual) {
                const btnEliminar = document.createElement("button");
                btnEliminar.textContent = "Eliminar";
                btnEliminar.addEventListener("click", () => eliminarUsuario(usuario._id));
                elemento.appendChild(btnEliminar);
            }

            lista.appendChild(elemento);
        });

    } catch (error) {
        lista.textContent = error.message;
    }
}

function editarUsuario(usuario) {
    usuarioEditando = usuario._id;

    document.getElementById("tituloFormularioUsuario").textContent = "Editar usuario";
    document.getElementById("nombreUsuario").value = usuario.name;
    document.getElementById("correoUsuario").value = usuario.email;
    document.getElementById("contrasenaUsuario").value = "";
    document.getElementById("telefonoUsuario").value = usuario.phone || "";
    document.getElementById("rolUsuario").value = usuario.role;

    document.getElementById("contrasenaUsuario").required = false;
    document.getElementById("ayudaContrasena").textContent =
        "Deja la contraseña vacía si no deseas cambiarla.";

    document.getElementById("btnGuardarUsuario").textContent = "Actualizar usuario";
    document.getElementById("btnCancelarUsuario").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarUsuario(id) {
    const confirmar = confirm(
        "¿Estás segura de que deseas eliminar este usuario?"
    );

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/api/users/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo eliminar el usuario.");
        }

        mostrarMensajeUsuario(resultado.message);
        await cargarUsuarios();

    } catch (error) {
        mostrarMensajeUsuario(error.message, true);
    }
}

document.getElementById("formUsuario").addEventListener("submit", async event => {
    event.preventDefault();

    const usuario = {
        name: document.getElementById("nombreUsuario").value.trim(),
        email: document.getElementById("correoUsuario").value.trim(),
        phone: document.getElementById("telefonoUsuario").value.trim(),
        role: document.getElementById("rolUsuario").value
    };

    const password = document.getElementById("contrasenaUsuario").value;

    if (!usuario.name || !usuario.email) {
        mostrarMensajeUsuario("Completa los campos obligatorios.", true);
        return;
    }

    if (!usuarioEditando && password.length < 6) {
        mostrarMensajeUsuario("La contraseña debe tener mínimo 6 caracteres.", true);
        return;
    }

    if (password && password.length < 6) {
        mostrarMensajeUsuario("La contraseña debe tener mínimo 6 caracteres.", true);
        return;
    }

    if (password) {
        usuario.password = password;
    }

    const metodo = usuarioEditando ? "PUT" : "POST";

    const url = usuarioEditando
        ? `/api/users/${usuarioEditando}`
        : "/api/users";

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(usuario)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || "No se pudo guardar el usuario.");
        }

        mostrarMensajeUsuario(resultado.message);
        limpiarFormularioUsuario();
        await cargarUsuarios();

    } catch (error) {
        mostrarMensajeUsuario(error.message, true);
    }
});

function limpiarFormularioUsuario() {
    document.getElementById("formUsuario").reset();

    usuarioEditando = null;

    document.getElementById("contrasenaUsuario").required = false;
    document.getElementById("tituloFormularioUsuario").textContent = "Registrar usuario";
    document.getElementById("btnGuardarUsuario").textContent = "Guardar usuario";
    document.getElementById("btnCancelarUsuario").hidden = true;

    document.getElementById("ayudaContrasena").textContent =
        "La contraseña debe tener mínimo 6 caracteres.";
}

function mostrarMensajeUsuario(mensaje, error = false) {
    const elemento = document.getElementById("mensajeUsuario");
    elemento.textContent = mensaje;
    elemento.style.color = error ? "#b83227" : "#287a3d";
}

document.getElementById("btnCancelarUsuario")
    .addEventListener("click", limpiarFormularioUsuario);

document.getElementById("btnCargarUsuarios")
    .addEventListener("click", cargarUsuarios);

cargarUsuarios();
