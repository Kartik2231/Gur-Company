import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { products } from "../data/products";
import { useProductCatalog } from "../context/ProductContext";
import shopHeroWoman from "../assets/neha-kapoor.jpeg";
import arrow from '../assets/arrow.png'
import gur from '../assets/gur-lifecycle.jpeg'
import rotatearrow from '../assets/rotate-arrow.png'

export { products };

function Shop() {
  const { addToCart } = useAuth();
  const { products: shopProducts, error: catalogError } = useProductCatalog();
  const [addedProduct, setAddedProduct] = useState("");
  const handleAddToCart = (product) => {
    addToCart(product);
    setAddedProduct(product.id);
    window.setTimeout(() => setAddedProduct((current) => current === product.id ? "" : current), 1600);
  };
  return (
    <main className="shop-page">

      <div className="shop-banner">
        <div className="container">
          <div className="content">
            <div className="shop-breadcrumb"><Link to="/">Home</Link><span>›</span><span>Shop</span>
            </div>
            <div className="eyebrow">
              <hr />
              <p className="shop-eyebrow">the gur collection . gur company</p>

            </div>
            <h1>Goodness in</h1>
            <h2>every form.</h2>
            <p>Explore our range of traditional jaggery favourites and naturally inspired gur treats, made to bring a little more goodness to everyday moments.</p>
            <div className="shop-hero-button">
              <a href="#products">Explore Our Products</a>
              <img src={arrow} alt="" />
            </div>
          </div>

          <div className="shop-hero-art">
            <img src={gur} alt="" />
          </div>
        </div>
      </div>

      <section className="shop-intro">
        <p className="shop-eyebrow">OUR COLLECTION</p>
        <h2>Find your everyday
          favourite.
        </h2>
        <p>From classic jaggery blocks to easy-to-use powder and syrup, discover the forms and flavours that fit your kitchen.</p>
      </section>

      <section className="shop-product-section" id="all-products">
        <div className="shop-section-heading"><p className="shop-eyebrow">SHOP THE COLLECTION</p>
          <h2>All
            Products
          </h2>
        </div>
        {catalogError && <p className="shop-catalog-error" role="status">Showing saved products. The latest product availability could not be loaded: {catalogError}</p>}
        <div className="shop-product-grid" aria-label="All products">
          {shopProducts.map((product) => (
            <article className="shop-product-card" id={product.id === "gur-almond" ? "gur-specials" : product.id} key={product.id}>
              <div className="shop-product-image">
                <span className="shop-product-tag">{product.tag}</span>
                <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></Link>
              </div>
              <div className="shop-product-info">
                <div>
                  <span className="shop-product-category">{product.category}</span><h3><Link className="shop-product-title-link" to={`/product/${product.id}`}>{product.name}</Link>
                  </h3>
                </div>
                <p>{product.description}</p>
                <button type="button" className="shop-add-cart" onClick={() => handleAddToCart(product)}>
                  {addedProduct === product.id ? "Added to Cart ✓" : "Add to Cart"}
                  <span aria-hidden="true">＋</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="shop-bottom-cta">
        <div className="container">
          <p className="shop-eyebrow">PURE & UNREFINED GUR</p>
          <h2>Pure, traditional gur for your daily life.</h2>
          <p>From rich bheli to fine jaggery powder, explore our range of authentic, chemical-free gur made straight from fresh sugarcane.</p>
          <div className="get-touch">
            <Link to="/Contact">Get in touch
            </Link>
            <img src={rotatearrow} alt="" />
          </div>
        </div>
      </section>
    </main>
  );
}
export default Shop;
