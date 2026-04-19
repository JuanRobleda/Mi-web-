const supabaseUrl = "https://smreecorhaucshgadzte.supabase.co";
const supabaseKey = "sb_publishable_bvnbP4mZg49V4oDcB37K0Q_6-mFh0FH";

const client = window.supabase.createClient(supabaseUrl, supabaseKey);

// PRODUCTOS
async function cargarProductos(filtro = "") {

  let query = client.from("productos").select("*");

  if (filtro) {
    query = query.ilike("nombre", `%${filtro}%`);
  }

  const { data } = await query;

  const grid = document.querySelector(".grid");
  if (!grid) return;

  grid.innerHTML = "";

  data.forEach(p => {
    grid.innerHTML += `
      <div class="product-card">
        <div class="card-banner">
          <img src="${p.imagen}" class="image-contain">
        </div>

        <div class="card-content">
          <h3>${p.nombre}</h3>

          <div class="card">
            <div class="loader">
              <p>Ver</p>
              <div class="words">
                <span class="word">Detalles</span>
                <span class="word">Producto</span>
                <span class="word">Ahora</span>
                <span class="word">Comprar</span>
                <span class="word">Info</span>
              </div>
            </div>

            <a href="producto.html?producto=${p.id}" style="text-decoration:none; color:white;">
              <div style="text-align:center; margin-top:10px;">
                👉 Ir al producto
              </div>
            </a>
          </div>

        </div>
      </div>
    `;
  });
}

// BUSCADOR
const btnBuscar = document.getElementById("btnBuscar");
if (btnBuscar) {
  btnBuscar.onclick = () => {
    const texto = document.getElementById("buscador").value;
    cargarProductos(texto);
  };
}

// CONTACTO ARRIBA
const btnWhatsTop = document.getElementById("btnWhatsTop");
if (btnWhatsTop) {
  btnWhatsTop.href = "https://wa.me/50587120478";
}

const btnCorreoTop = document.getElementById("btnCorreoTop");
if (btnCorreoTop) {
  btnCorreoTop.href = "mailto:juegomodus@gmail.com";
}

// DETALLE PRODUCTO
async function cargarDetalle() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("producto");

  if (!id) return;

  const { data, error } = await client
    .from("productos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    return;
  }

  if (data) {
    const img = document.getElementById("imgProducto");
    const nombre = document.getElementById("nombre");
    const descripcion = document.getElementById("descripcion");
    const origen = document.getElementById("origen");
    const tipo = document.getElementById("tipo");

    if (img) img.src = data.imagen;
    if (nombre) nombre.innerText = data.nombre;
    if (descripcion) descripcion.innerText = data.descripcion;
    if (origen) origen.innerText = data.origen;
    if (tipo) tipo.innerText = data.tipo;

    const mensaje = `Hola, quiero información sobre ${data.nombre}`;

    // WHATSAPP
    const btnWhats = document.getElementById("btnWhats");
    if (btnWhats) {
      btnWhats.href =
        `https://wa.me/50587120478?text=${encodeURIComponent(mensaje)}`;
    }

    // 🔥 CORREO ARREGLADO (ESTE ES EL CAMBIO CLAVE)
    const btnCorreo = document.getElementById("btnCorreo");
    if (btnCorreo) {
      btnCorreo.onclick = () => {
        const asunto = "Consulta " + data.nombre;

        const url = `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=juegomodus@gmail.com&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}`;

        window.open(url, "_blank");
      };
    }
  }
}

// FILTRO SILLAS
function filtrarSillas() {
  client
    .from("productos")
    .select("*")
    .ilike("nombre", "%silla%")
    .then(({ data }) => {

      const grid = document.querySelector(".grid");
      grid.innerHTML = "";

      data.forEach(p => {
        grid.innerHTML += `
          <div class="product-card">
            <div class="card-banner">
              <img src="${p.imagen}" class="image-contain">
            </div>

            <div class="card-content">
              <h3>${p.nombre}</h3>

              <a href="producto.html?producto=${p.id}" class="animated-button">
                Ver detalles
              </a>
            </div>
          </div>
        `;
      });

    });
}

// FILTRO CATEGORIA
function filtrarCategoria(cat) {
  client
    .from("productos")
    .select("*")
    .eq("categoria", cat)
    .then(({ data }) => {

      const grid = document.querySelector(".grid");
      if (!grid) return;

      grid.innerHTML = "";

      data.forEach(p => {
        grid.innerHTML += `
          <div class="product-card">
            <div class="card-banner">
              <img src="${p.imagen}" class="image-contain">
            </div>

            <div class="card-content">
              <h3>${p.nombre}</h3>

              <a href="producto.html?producto=${p.id}" class="animated-button">
                Ver detalles
              </a>
            </div>
          </div>
        `;
      });

    });
}

// INICIO
cargarProductos();
cargarDetalle();