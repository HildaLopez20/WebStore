import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { useCart } from "./hooks/useCart";

import {
  Search,
  Headphones,
  Mouse,
  Laptop,
  Keyboard,
  Speaker,
  Package,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  CheckCircle,
  LayoutGrid,
  UserRound,
  LogOut,
} from "lucide-react";

import api from "./config/api";
import {
  productImages,
  heroImage,
} from "./config/productImages";

interface Categoria {
  id_categoria: number;
  nombre: string | null;
}

interface Producto {
  id_producto: number;
  id_categoria: number | null;
  nombre: string | null;
  precio: string | number | null;
  stock: number | null;
  categorias?: Categoria | null;
}

function ProductIcon({ nombre }: { nombre: string }) {
  const name = nombre.toLowerCase();

  if (name.includes("audífono")) {
    return <Headphones size={85} strokeWidth={1.2} />;
  }

  if (name.includes("mouse")) {
    return <Mouse size={85} strokeWidth={1.2} />;
  }

  if (name.includes("laptop")) {
    return <Laptop size={85} strokeWidth={1.2} />;
  }

  if (name.includes("teclado")) {
    return <Keyboard size={85} strokeWidth={1.2} />;
  }

  if (name.includes("parlante")) {
    return <Speaker size={85} strokeWidth={1.2} />;
  }

  return <Package size={85} strokeWidth={1.2} />;
}

export default function App() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { addProduct, totalItems, loading: cartLoading, error: cartError } = useCart();
  const [cartMessage, setCartMessage] = useState("");

  async function handleAdd(id: number) {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (isAdmin) return;
    setCartMessage("");
    try {
      await addProduct(id, 1);
      setCartMessage("Producto agregado al carrito.");
    } catch {
      setCartMessage("");
    }
  }

  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todos");

  useEffect(() => {
    let activo = true;

    async function cargarProductos() {
      try {
        const response = await api.get<Producto[]>("/productos");

        if (activo) {
          setProductos(response.data);
        }
      } catch {
        if (activo) {
          setError("No se pudo conectar con la API.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargarProductos();

    return () => {
      activo = false;
    };
  }, []);

  const categorias = [
    "Todos",
    ...new Set(
      productos
        .map((producto) => producto.categorias?.nombre)
        .filter((nombre): nombre is string => Boolean(nombre))
    ),
  ];

  const productosFiltrados = productos.filter((producto) => {
    const nombre = producto.nombre ?? "";

    const coincideBusqueda = nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoria === "Todos" ||
      producto.categorias?.nombre === categoria;

    return coincideBusqueda && coincideCategoria;
  });

  return (
    <>
      <div className="top-bar">
        <Sparkles size={14} />
        Tecnología, calidad y estilo en un solo lugar
      </div>

      <header className="header">
        <div className="header-content">

          <a href="#" className="logo">
            WebStore<span>.</span>
          </a>

          <nav className="navigation">
            <a href="#">Inicio</a>
            <a href="#productos">Productos</a>
            <a href="#categorias">Categorías</a>
            <a href="#nosotros">Nosotros</a>
          </nav>

          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <span className="header-user">
                  <UserRound size={19} />
                  <span>Hola, {user?.first_name || user?.usuario || "Cliente"}</span>
                </span>
                {!isAdmin && (
                  <Link to="/mi-cuenta" className="header-login"><UserRound size={18} /> Mi cuenta</Link>
                )}
                {!isAdmin && (
                  <Link to="/mis-compras" className="header-login">
                    <ShoppingBag size={18} /> Mis compras
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="header-register">
                    Panel administrativo
                  </Link>
                )}
                <button type="button" className="header-login" onClick={logout}>
                  <LogOut size={18} /> Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="header-login">
                  <UserRound size={19} /> Iniciar sesión
                </Link>
                <Link to="/register" className="header-register">
                  Registrarse
                </Link>
              </>
            )}
            {!isAdmin && (
              <Link to="/carrito" className="brand-icon cart-link" aria-label={`Carrito: ${totalItems} artículos`}>
                <ShoppingBag size={24} />
                <span className="cart-count">{totalItems}</span>
              </Link>
            )}
          </div>

        </div>
      </header>

      <main className="container">

        <section className="hero">
          <div className="hero-content">

            <span className="eyebrow">
              DESCUBRE NUESTRA COLECCIÓN
            </span>

            <h1>
              Tecnología que complementa
              <em> tu estilo.</em>
            </h1>

            <p>
              Encuentra productos que hacen tu día
              más práctico, conectado y especial.
            </p>

            <a href="#productos" className="primary-button">
              Explorar colección
              <ArrowRight size={19} />
            </a>

          </div>

          <div className="hero-art">
            <div className="hero-photo">
              <img src={heroImage} alt="Colección tecnológica WebStore" className="hero-img" />
            </div>

            <span className="floating-label">
              <Sparkles size={17} />
              Tecnología & Estilo
            </span>
          </div>
        </section>

        <section className="benefits">

          <article className="benefit">
            <ShieldCheck size={30} />
            <div>
              <h3>Compra segura</h3>
              <p>Acceso protegido a tu cuenta</p>
            </div>
          </article>

          <article className="benefit">
            <Package size={30} />
            <div>
              <h3>Variedad de productos</h3>
              <p>Encuentra tus favoritos</p>
            </div>
          </article>

          <article className="benefit">
            <ShoppingBag size={30} />
            <div>
              <h3>Compra en línea</h3>
              <p>Desde un solo lugar</p>
            </div>
          </article>

        </section>

        <section id="productos" className="catalog">

          <div className="section-heading">
            <span className="eyebrow">
              SELECCIONADOS PARA TI
            </span>

            <h2>Nuestros productos</h2>

            <p>
              Descubre nuestra colección de tecnología
              y accesorios.
            </p>
          </div>

          <div className="catalog-toolbar" id="categorias">

            <div className="categories">

              {categorias.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    categoria === item
                      ? "category-button active"
                      : "category-button"
                  }
                  onClick={() => setCategoria(item)}
                >
                  {item === "Todos" && (
                    <LayoutGrid size={16} />
                  )}

                  {item}
                </button>
              ))}

            </div>

            <div className="search-box">
              <Search size={19} />

              <input
                type="search"
                placeholder="Buscar productos..."
                aria-label="Buscar productos"
                value={busqueda}
                onChange={(event) =>
                  setBusqueda(event.target.value)
                }
              />
            </div>

          </div>

          {cargando && (
            <div className="status-message">
              Cargando productos...
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {!cargando && !error && (
            <div className="connection">
              <CheckCircle size={17} />
              Catálogo conectado correctamente
            </div>
          )}

          {!isAdmin && cartError && <p className="error-message" role="alert">{cartError}</p>}
          {!isAdmin && cartMessage && !cartError && <p className="connection" role="status">{cartMessage}</p>}
          <div className="product-grid">

            {productosFiltrados.map((producto) => (
              <article
                className="product-card"
                key={producto.id_producto}
              >

                <div className="product-image">

                  <span className="product-tag">
                    {producto.categorias?.nombre ??
                      "Productos"}
                  </span>

                  {productImages[producto.id_producto] ? (
                    <img src={productImages[producto.id_producto]} alt={producto.nombre ?? "Producto"} className="product-photo" loading="lazy" />
                  ) : (
                    <ProductIcon nombre={producto.nombre ?? ""} />
                  )}

                </div>

                <div className="product-content">

                  <span className="product-category">
                    {producto.categorias?.nombre ??
                      "Productos"}
                  </span>

                  <h3>
                    {producto.nombre ?? "Sin nombre"}
                  </h3>

                  <p className="price">
                    {producto.precio === null
                      ? "Precio no disponible"
                      : `L ${Number(producto.precio).toLocaleString(
                          "es-HN",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}`}
                  </p>

                  <div className="product-bottom">

                    <span
                      className={
                        (producto.stock ?? 0) > 0
                          ? "stock available"
                          : "stock unavailable"
                      }
                    >
                      <span className="stock-dot" />

                      {(producto.stock ?? 0) > 0
                        ? `${producto.stock} disponibles`
                        : "Agotado"}
                    </span>

                  </div>

                  <Link to={`/productos/${producto.id_producto}`} className="secondary-button">Ver detalle</Link>
                  {!isAdmin && (
                    <button type="button" className="product-add-cart" disabled={cartLoading || (producto.stock ?? 0) < 1 || producto.precio === null} onClick={() => void handleAdd(producto.id_producto)}>
                      <ShoppingBag size={17} />
                      Añadir al carrito
                    </button>
                  )}
                </div>
              </article>
            ))}

          </div>

          {!cargando &&
            !error &&
            productosFiltrados.length === 0 && (
              <div className="status-message">
                No encontramos productos con esa búsqueda.
              </div>
            )}

        </section>

        <section className="about" id="nosotros">

          <span className="eyebrow">
            NUESTRA ESENCIA
          </span>

          <h2>Más que tecnología, una experiencia.</h2>

          <p>
            En WebStore reunimos productos tecnológicos
            y accesorios para acompañarte en tu vida
            cotidiana.
          </p>

          <a href="#productos" className="secondary-button">
            Conoce nuestros productos
            <ArrowRight size={18} />
          </a>

        </section>

      </main>

      <footer className="footer">

        <div className="footer-content">

          <div>
            <h2>WebStore.</h2>

            <p>
              Tecnología que complementa tu estilo.
            </p>
          </div>

          <div>
            <h3>Explorar</h3>
            <a href="#">Inicio</a>
            <a href="#productos">Productos</a>
            <a href="#categorias">Categorías</a>
          </div>

          <div>
            <h3>Información</h3>
            <a href="#nosotros">Sobre nosotros</a>
          </div>

        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} WebStore.
          Todos los derechos reservados.
        </div>

      </footer>
    </>
  );
}