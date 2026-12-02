import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";
import { products as builtInProducts } from "../data/products";

const ProductContext = createContext(null);

async function fetchProductCatalog() {
  const result = await apiRequest("/api/products");
  if (!Array.isArray(result.products) || !Array.isArray(result.hiddenProductIds)) {
    throw new Error("The product catalog response was invalid.");
  }
  return {
    products: result.products,
    hiddenProductIds: result.hiddenProductIds.map(String),
  };
}

export function ProductProvider({ children }) {
  const [addedProducts, setAddedProducts] = useState([]);
  const [hiddenProductIds, setHiddenProductIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchProductCatalog();
      setAddedProducts(result.products);
      setHiddenProductIds(result.hiddenProductIds);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchProductCatalog()
      .then((result) => {
        if (active) {
          setAddedProducts(result.products);
          setHiddenProductIds(result.hiddenProductIds);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const products = useMemo(() => {
    const hiddenIds = new Set(hiddenProductIds.map(String));
    return [
      ...builtInProducts.filter((product) => !hiddenIds.has(String(product.id))),
      ...addedProducts,
    ];
  }, [addedProducts, hiddenProductIds]);

  const value = useMemo(() => ({
    products,
    builtInProducts,
    hiddenProductIds,
    loading,
    error,
    refreshProducts,
  }), [products, hiddenProductIds, loading, error, refreshProducts]);

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProductCatalog() {
  const value = useContext(ProductContext);
  if (!value) {
    throw new Error("useProductCatalog must be used inside ProductProvider.");
  }
  return value;
}
