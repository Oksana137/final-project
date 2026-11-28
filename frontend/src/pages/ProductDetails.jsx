import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import { fetchProductById } from "../units/network";
import {
  addProductToCart,
  applyCartAmountToProduct,
  deleteProductInCart,
  getCartQuantities,
  getTotalPrice,
  updateProductInCart,
} from "../units/storage";
import productPhotoFraming from "../units/productPhotoFraming.json";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
});

const ProductDetails = () => {
  const { productId } = useParams();
  const { setCartQuantities, setTotalPrice } = useContext(CartContext);
  const [result, setResult] = useState(null);
  const [cartError, setCartError] = useState(false);
  const current = result?.productId === productId ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    setCartError(false);
    window.scrollTo(0, 0);

    fetchProductById(productId, { signal: controller.signal })
      .then((product) => {
        if (!controller.signal.aborted) setResult({ productId, product });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ productId, error });
      });

    return () => controller.abort();
  }, [productId]);

  if (!current?.product) {
    const error = current?.error;
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 text-slate-950 sm:px-8">
        {error ? (
          <>
            <h1 className="mb-4 text-2xl font-bold">
              {error.status === 404 ? "Product not found" : "Unable to load this product"}
            </h1>
            <Link to="/" className="font-semibold text-blue-700 hover:underline">
              Back to all products
            </Link>
          </>
        ) : (
          <p role="status" className="text-slate-600">Loading product…</p>
        )}
      </main>
    );
  }

  const { id, name, description, price, category, image, specifications } = current.product;
  const cartProduct = applyCartAmountToProduct({ id, name, description, price, image, category });
  const { amount } = cartProduct;
  const frame = productPhotoFraming[image];
  const categoryPath = category && `/category/${category.id}`;

  const changeQuantity = (change) => {
    const savedProduct = applyCartAmountToProduct(cartProduct);
    const nextAmount = Math.max(0, savedProduct.amount + change);
    if (nextAmount === savedProduct.amount || !Number.isSafeInteger(nextAmount)) return;

    const nextProduct = { ...savedProduct, amount: nextAmount };
    if (nextAmount === 0) deleteProductInCart(savedProduct);
    else if (savedProduct.amount === 0) addProductToCart(nextProduct);
    else updateProductInCart(nextProduct);

    setCartError(applyCartAmountToProduct(cartProduct).amount !== nextAmount);
    setCartQuantities(getCartQuantities());
    setTotalPrice(getTotalPrice());
  };

  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-slate-50 pb-12 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-5 text-sm text-slate-600 sm:py-6">
          <Link to="/" className="font-medium hover:text-blue-700">All Products</Link>
          <span aria-hidden="true">›</span>
          {categoryPath && (
            <>
              <Link to={categoryPath} className="font-medium hover:text-blue-700">{category.name}</Link>
              <span aria-hidden="true">›</span>
            </>
          )}
          <span aria-current="page" className="font-semibold text-slate-950">{name}</span>
        </nav>

        <section className="grid items-center gap-6 md:grid-cols-[1.12fr_1fr] lg:gap-14">
          <figure className="grid min-h-56 place-items-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 lg:min-h-[28rem]">
            {image && (
              <div className="relative aspect-square w-full max-w-[25.5rem]">
                <img
                  className="absolute inset-0 h-full w-full object-contain"
                  style={frame && { transform: `translate(${frame.x}%, ${frame.y}%) scale(${frame.scale})` }}
                  src={import.meta.env.VITE_API_URL + image}
                  alt={name}
                />
              </div>
            )}
          </figure>

          <div className="min-w-0">
            {categoryPath && (
              <Link to={categoryPath} className="inline-block rounded-lg bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800 hover:bg-blue-200">
                {category.name}
              </Link>
            )}
            <h1 className="mt-3 break-words text-4xl font-bold leading-tight tracking-tight lg:text-6xl">{name}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{description}</p>
            <p className="mt-5 text-4xl font-bold tracking-tight tabular-nums">{priceFormat.format(price)}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {amount > 0 ? (
                <div className="cart-quantity" role="group" aria-label="Quantity in cart">
                  <div className="join">
                    <button type="button" className="join-item btn" aria-label="Decrease quantity" onClick={() => changeQuantity(-1)}>
                      −
                    </button>
                    <output className="join-item btn tabular-nums" aria-label="Quantity">{amount}</output>
                    <button type="button" className="join-item btn" aria-label="Increase quantity" onClick={() => changeQuantity(1)}>
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => changeQuantity(1)}
                  className="btn min-h-[3.125rem] flex-1 rounded-xl border-slate-950 bg-slate-950 px-5 text-white hover:border-slate-800 hover:bg-slate-800 sm:max-w-72"
                >
                  <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h3l2.5 12h11l2-8H6" />
                    <circle cx="9" cy="20" r="1" />
                    <circle cx="18" cy="20" r="1" />
                  </svg>
                  Add to Cart
                </button>
              )}
            </div>
            <div aria-live="polite" className="mt-2 min-h-6 text-sm">
              {cartError && <span className="mr-2 text-red-700">Could not update the cart. Please try again.</span>}
              {amount > 0 && <Link to="/cart" className="font-semibold text-blue-700 hover:underline">View cart</Link>}
            </div>
          </div>
        </section>

        {Array.isArray(specifications) && specifications.length > 0 && (
          <section aria-labelledby="product-specifications" className="mt-8">
            <h2 id="product-specifications" className="mb-4 text-2xl font-bold tracking-tight">Key specifications</h2>
            <dl className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
              {specifications.map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-1 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </main>
  );
};

export default ProductDetails;
