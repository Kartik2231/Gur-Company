import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth, useRequireLogin } from "../context/AuthContext";
import { useProductCatalog } from "../context/ProductContext";
import { gurProducts } from "../data/gurLifeProducts.js";

function SearchResults() {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useAuth();
  const requireLogin = useRequireLogin();
  const { products } = useProductCatalog();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const normalizedQuery = query.toLowerCase();
  const searchableProducts = [
    ...products,
    ...gurProducts.map(product => ({ ...product, category: "Gur Life" })),
  ];
  const matches = normalizedQuery
    ? searchableProducts.filter(product =>
      `${product.name} ${product.category || ""} ${product.description || ""}`
        .toLowerCase()
        .includes(normalizedQuery)
    )
    : [];
  const results = matches.slice(0, 4);
  const buyNow = product => navigate("/checkout", {
    state: {
      items: [{
        ...product,
        price: Number(product.price) || 149,
        lineId: `search-buy-${product.id}-${Date.now()}`,
        qty: 1,
      }],
      directBuy: true,
    },
  });

  return (
    <main className="product-search-page">
      <section className="product-search-content">
        {matches.length ? (
          <div className="product-search-grid">
            {results.map(product => {
              const saved = wishlist.some(item => String(item.id) === String(product.id));
              return (
                <article className="product-search-card" key={product.id}>
                  <button
                    className={`product-search-wishlist${saved ? " saved" : ""}`}
                    type="button"
                    aria-label={saved ? `${product.name} is in your wishlist` : `Add ${product.name} to wishlist`}
                    aria-pressed={saved}
                    onClick={() => requireLogin(() => toggleWishlist(product))}
                  >
                    {saved ? "♥" : "♡"}
                  </button>
                  <Link className="product-search-card-link" to={`/product/${product.id}`}>
                    <div className="product-search-image">
                      <img src={product.image} alt={product.name} />
                    </div>
                    <h2>{product.name}</h2>
                  </Link>
                  <p className="product-search-description">
                    {product.description || "A naturally made jaggery favourite for everyday use."}
                  </p>
                  <strong className="product-search-price">₹{Number(product.price) || 149}</strong>
                  <div className="product-search-actions">
                    <button className="product-search-add-cart" type="button" onClick={() => addToCart({ ...product, price: Number(product.price) || 149 })}>
                      Add to Cart
                    </button>
                    <button className="product-search-buy" type="button" onClick={() => buyNow(product)}>
                      Buy Now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="product-search-empty">
            <h1>No products found</h1>
            {query
              ? <p>No products found for “{query}”. Try searching for another Gur product.</p>
              : <p>Enter a product name in the search field to find Gur products.</p>}
          </div>
        )}
      </section>
    </main>
  );
}

export default SearchResults;
