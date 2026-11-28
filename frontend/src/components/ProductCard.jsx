import { Link } from "react-router-dom";
import { useState, useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import Counter from "./Counter";
import { addProductToCart, isProductInCart } from "../units/storage";
import productPhotoFraming from "../units/productPhotoFraming.json";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
});

const ProductCard = ({ product }) => {
  const [isInCart, setIsInCart] = useState(isProductInCart(product));
  const { cartQuantities, setCartQuantities } = useContext(CartContext);
  const photoFraming = productPhotoFraming[product.image];

  const addToCartHandle = () => {
    setIsInCart(true);
    product.amount = 1;
    addProductToCart(product);
    setCartQuantities(cartQuantities + 1);
  };

  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-950">
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-white">
        {product.image && (
          <img
            className="absolute inset-0 h-full w-full bg-white object-contain"
            style={photoFraming && {
              transform: `translate(${photoFraming.x}%, ${photoFraming.y}%) scale(${photoFraming.scale})`,
            }}
            src={import.meta.env.VITE_API_URL + product.image}
            alt={product.name}
            loading="lazy"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h2 className="text-xl font-bold leading-tight">
          <Link
            to={`/products/${product.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-blue-600"
          >
            {product.name}
          </Link>
        </h2>
        {product.description && (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>
        )}
        <div className="mb-5 mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <span className="text-xl font-bold">{priceFormat.format(product.price)}</span>
          <Link to={`/category/${product.category.id}`} className="relative z-10 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-blue-100">
            {product.category.name}
          </Link>
        </div>
        <div className="product-card-actions relative z-10 flex min-h-12 items-center justify-center">
          {isInCart ? (
            <Counter product={product} setIsInCart={setIsInCart} />
          ) : (
            <button
              className="btn w-full rounded-xl border-slate-950 bg-slate-950 text-white hover:border-slate-800 hover:bg-slate-800"
              onClick={() => {
                addToCartHandle();
              }}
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
      </div>
    </article>
  );
};

export default ProductCard;
