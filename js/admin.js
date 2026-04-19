const supabaseUrl = "https://smreecorhaucshgadzte.supabase.co";
const supabaseKey = "sb_publishable_bvnbP4mZg49V4oDcB37K0Q_6-mFh0FH";

const client = window.supabase.createClient(supabaseUrl, supabaseKey);

// LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await client.auth.signInWithPassword({ email, password });

  if (error) return alert("Error al iniciar sesión");

  verificarSesion();
}

// LOGOUT
async function logout() {
  await client.auth.signOut();
  location.reload();
}

// SESION
async function verificarSesion() {
  const { data } = await client.auth.getSession();

  if (data.session) {
    document.getElementById("login").style.display = "none";
    document.getElementById("panel").style.display = "block";
    cargarProductos();
  } else {
    document.getElementById("login").style.display = "block";
    document.getElementById("panel").style.display = "none";
  }
}

// LISTA
async function cargarProductos() {
  const { data, error } = await client.from("productos").select("*");

  if (error) {
    console.error("ERROR CARGAR:", error);
    return;
  }

  const lista = document.getElementById("listaProductos");
  lista.innerHTML = "";

  data.forEach(p => {
    lista.innerHTML += `
      <div class="producto">
        <img src="${p.imagen}">
        <div>
          <b>${p.nombre}</b><br>
          <small>${p.categoria || "Sin categoría"}</small>
        </div>

        <div class="acciones">
          <button onclick="editarProducto(${p.id})">✏️</button>
          <button onclick="eliminarProducto(${p.id})">🗑️</button>
        </div>
      </div>
    `;
  });
}

// EDITAR
window.editarProducto = async function(id) {
  const { data, error } = await client
    .from("productos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return console.error(error);

  document.getElementById("idProducto").value = data.id;
  document.getElementById("nombre").value = data.nombre;
  document.getElementById("descripcion").value = data.descripcion;
  document.getElementById("origen").value = data.origen;
  document.getElementById("tipo").value = data.tipo;
  document.getElementById("categoria").value = data.categoria || "";
};

// ELIMINAR
window.eliminarProducto = async function(id) {
  if (!confirm("¿Eliminar producto?")) return;

  const { error } = await client.from("productos").delete().eq("id", id);

  if (error) {
    console.error("ERROR ELIMINAR:", error);
    alert("Error al eliminar");
    return;
  }

  cargarProductos();
};

// GUARDAR
document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("formProducto");

  if (!form) {
    console.error("FORM NO ENCONTRADO ❌");
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("CLICK EN GUARDAR 🔥");

    const id = document.getElementById("idProducto").value;
    const file = document.getElementById("img").files[0];

    let imageUrl = "https://via.placeholder.com/300";

    // SUBIR IMAGEN
    if (file) {
      const fileName = Date.now() + "-" + file.name;

      const { error } = await client.storage
        .from("productos")
        .upload(fileName, file);

      if (error) {
        console.error("ERROR IMAGEN:", error);
        alert("Error subiendo imagen");
        return;
      }

      imageUrl = `${supabaseUrl}/storage/v1/object/public/productos/${fileName}`;
    }

    // SI EDITAS SIN IMAGEN
    if (id && !file) {
      const { data } = await client
        .from("productos")
        .select("imagen")
        .eq("id", id)
        .single();

      if (data) imageUrl = data.imagen;
    }

    const categoriaValor = document.getElementById("categoria").value;

    const producto = {
      nombre: document.getElementById("nombre").value,
      descripcion: document.getElementById("descripcion").value || "sin descripcion",
      imagen: imageUrl,
      origen: document.getElementById("origen").value,
      tipo: document.getElementById("tipo").value,
      categoria: categoriaValor ? categoriaValor : "general"
    };

    console.log("PRODUCTO:", producto);

    let respuesta;

    if (id) {
      respuesta = await client
        .from("productos")
        .update(producto)
        .eq("id", id);
    } else {
      respuesta = await client
        .from("productos")
        .insert([producto]);
    }

    if (respuesta.error) {
      console.error("ERROR FINAL:", respuesta.error);
      alert("Error: " + respuesta.error.message);
      return;
    }

    alert("Guardado correctamente ✅");

    form.reset();
    document.getElementById("idProducto").value = "";

    cargarProductos();
  });

});

// INICIO
verificarSesion();