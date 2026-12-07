
const formulario = document.getElementById("formLogin");

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const mensaje = document.getElementById("mensajeLogin");

    mensaje.textContent = "Verificando datos...";

    try {
        const respuesta = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            mensaje.textContent = resultado.message || "Error al iniciar sesión.";
            return;
        }

        if (resultado.data.user.role !== "administrador") {
            mensaje.textContent = "Acceso denegado. Solo administradores.";
            return;
        }

        localStorage.setItem("token", resultado.data.token);
        localStorage.setItem("usuario", JSON.stringify(resultado.data.user));

        mensaje.textContent = "¡Bienvenido a FoodAdmin!";

        window.location.href = "index.html";

    } catch (error) {
        mensaje.textContent = "No se pudo conectar con la API.";
        console.error(error);
    }
});
