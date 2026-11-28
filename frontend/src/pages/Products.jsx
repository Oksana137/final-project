import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchProducts, fetchProductsByCategory } from "../units/network";
import { applyCartAmountToProduct } from "../units/storage";
import ProductCard from "../components/ProductCard";
import Categories from "../components/Categories";

const productsPerPage = 12;
const pageButtonClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-950 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40 aria-[current=page]:border-slate-950 aria-[current=page]:bg-slate-950 aria-[current=page]:text-white sm:h-10 sm:min-w-10";

const Products = () => {
  const { categoryName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [catalog, setCatalog] = useState(null);
  const products = catalog && catalog.categoryName === categoryName ? catalog.products : null;
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const visibleProducts = query
    ? products?.filter((product) =>
        [product.name, product.description].some((value) =>
          value?.toLowerCase().includes(query)
        )
      )
    : products;
  const totalProducts = visibleProducts?.length ?? 0;
  const pageCount = Math.ceil(totalProducts / productsPerPage);
  const pageParam = searchParams.get("page");
  const requestedPage = Number(pageParam);
  const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, Math.max(pageCount, 1))
    : 1;
  const pageStart = (currentPage - 1) * productsPerPage;
  const pageEnd = Math.min(pageStart + productsPerPage, totalProducts);
  const pageProducts = visibleProducts?.slice(pageStart, pageEnd);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const request = categoryName
      ? fetchProductsByCategory(options, categoryName)
      : fetchProducts(options);

    request
      .then((data) => {
        if (!controller.signal.aborted) {
          setCatalog({ categoryName, products: [...data].sort((first, second) => first.id - second.id) });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Error fetching products:", error.message);
        }
      });

    return () => {
      controller.abort();
    };
  }, [categoryName]);

  useEffect(() => {
    if (!products || pageParam === null || pageParam === String(currentPage)) return;

    const nextParams = new URLSearchParams(searchParams);
    if (currentPage === 1) nextParams.delete("page");
    else nextParams.set("page", String(currentPage));
    setSearchParams(nextParams, { replace: true });
  }, [products, pageParam, currentPage, searchParams, setSearchParams]);

  const goToPage = (page) => {
    if (page === currentPage || page < 1 || page > pageCount) return;

    const nextParams = new URLSearchParams(searchParams);
    if (page === 1) nextParams.delete("page");
    else nextParams.set("page", String(page));
    setSearchParams(nextParams);
    window.scrollTo(0, 0);
  };

  return (
    <main className="shop-catalog mx-auto max-w-screen-2xl px-4 pb-10 sm:px-8">
      <Categories />
      <div className="mb-6 mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-blue-50 px-4 py-5 sm:mb-10 sm:mt-8 sm:px-6">
        <h1 className="border-l-4 border-blue-600 pl-3 text-xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {categoryName ? products?.[0]?.category?.name ?? "Products" : "All Products"}
        </h1>
        {visibleProducts && (
          <span aria-live="polite" className="shrink-0 text-sm font-medium text-slate-600 sm:text-base">
            {pageCount > 1
              ? `Showing ${pageStart + 1}–${pageEnd} of ${totalProducts} products`
              : `${totalProducts} ${totalProducts === 1 ? "product" : "products"}`}
          </span>
        )}
      </div>
      {query && visibleProducts?.length === 0 && (
        <p className="py-6 text-slate-600">No products match your search.</p>
      )}
      <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {pageProducts?.map((product) => {
          const productCard = applyCartAmountToProduct(product);
          return <ProductCard key={product.id} product={productCard} />;
        })}
      </div>
      {pageCount > 1 && (
        <nav aria-label="Catalog pages" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            className={pageButtonClass}
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            <span aria-hidden="true" className="text-xl leading-none">‹</span>
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <button
              key={page}
              type="button"
              className={pageButtonClass}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              onClick={() => goToPage(page)}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            className={pageButtonClass}
            aria-label="Next page"
            disabled={currentPage === pageCount}
            onClick={() => goToPage(currentPage + 1)}
          >
            <span aria-hidden="true" className="text-xl leading-none">›</span>
          </button>
        </nav>
      )}
    </main>
  );
};

export default Products;
