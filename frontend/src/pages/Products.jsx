import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchProducts, fetchProductsByCategory } from "../units/network";
import { applyCartAmountToProduct } from "../units/storage";
import ProductCard from "../components/ProductCard";
import Categories from "../components/Categories";

const Products = () => {
  const { categoryName } = useParams();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const visibleProducts = query
    ? products?.filter((product) =>
        [product.name, product.description].some((value) =>
          value?.toLowerCase().includes(query)
        )
      )
    : products;

  useEffect(() => {
    const controller = new AbortController();

    const options = {
      signal: controller.signal,
    };

    if (categoryName) {
      fetchProductsByCategory(options, categoryName)
        .then((data) => setProducts(data))
        .catch((error) =>
          console.error("Error fetching products by category:", error.message)
        );
    } else {
      fetchProducts(options)
        .then((data) => setProducts(data))
        .catch((error) =>
          console.error("Error fetching products:", error.message)
        );
    }

    return () => {
      controller.abort();
    };
  }, [categoryName]);

  return (
    <main className="shop-catalog mx-auto max-w-screen-2xl px-4 pb-10 sm:px-8">
      <Categories />
      <div className="mb-6 mt-6 flex items-center justify-between gap-4 rounded-xl bg-blue-50 px-4 py-5 sm:mb-10 sm:mt-8 sm:px-6">
        <h1 className="border-l-4 border-blue-600 pl-3 text-xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {categoryName ? products?.[0]?.category?.name ?? "Products" : "All Products"}
        </h1>
        {visibleProducts && (
          <span aria-live="polite" className="shrink-0 text-sm font-medium text-slate-600 sm:text-base">
            {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}
          </span>
        )}
      </div>
      {query && visibleProducts?.length === 0 && (
        <p className="py-6 text-slate-600">No products match your search.</p>
      )}
      <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleProducts?.map((product) => {
          const productCard = applyCartAmountToProduct(product);
          return <ProductCard key={product.id} product={productCard} />;
        })}
      </div>
    </main>
  );
};

export default Products;
