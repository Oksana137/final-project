import { useContext, useEffect, useRef, useState } from "react";
import { getProductsInCart, getTotalPrice } from "../units/storage";
import { createOrder } from "../units/network";
import { CartContext } from "../contexts/CartContext";
import CartRow from "../components/CartRow";
import { useNavigate } from "react-router-dom";

const cartPrice = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
});

const checkoutAttemptKey = "checkoutAttempt";

const createCheckoutBody = (cart) => {
  const products = cart.map(({ id, amount }) => ({ id, quantity: amount }));
  products.sort((first, second) => first.id - second.id);
  return JSON.stringify({ products, total: getTotalPrice(cart) });
};

const getCheckoutKey = (body) => {
  const savedAttempt = sessionStorage.getItem(checkoutAttemptKey);
  let attempt;
  if (savedAttempt) {
    try {
      attempt = JSON.parse(savedAttempt);
    } catch {
      sessionStorage.removeItem(checkoutAttemptKey);
    }
  }
  if (attempt?.body === body && typeof attempt.key === "string" && attempt.key) {
    return attempt.key;
  }
  const key = crypto.randomUUID();
  sessionStorage.setItem(checkoutAttemptKey, JSON.stringify({ body, key }));
  return key;
};

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const activeCheckout = useRef(null);
  const { totalPrice, setTotalPrice, cartQuantities, setCartQuantities } =
    useContext(CartContext);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = getProductsInCart();
    setCart(savedCart);
    setTotalPrice(getTotalPrice(savedCart));
  }, [setTotalPrice]);

  useEffect(() => () => activeCheckout.current?.abort(), []);

  const placeOrderHandle = async () => {
    if (activeCheckout.current) return;
    const currentCart = getProductsInCart();
    if (currentCart.length === 0) return;

    const controller = new AbortController();
    activeCheckout.current = controller;
    setIsSubmitting(true);
    setCheckoutError("");

    try {
      const body = createCheckoutBody(currentCart);
      await createOrder({
        signal: controller.signal,
        method: "POST",
        headers: {
          authorization: localStorage.getItem("token"),
          "Content-Type": "application/json",
          "Idempotency-Key": getCheckoutKey(body),
        },
        body,
      });
      if (controller.signal.aborted) return;

      let remainingCart = getProductsInCart();
      if (createCheckoutBody(remainingCart) === body) {
        remainingCart = [];
        localStorage.setItem("cart", JSON.stringify([]));
      }
      sessionStorage.removeItem(checkoutAttemptKey);
      setCart(remainingCart);
      setTotalPrice(getTotalPrice(remainingCart));
      setCartQuantities(remainingCart.reduce((quantity, item) => quantity + item.amount, 0));
      navigate("/orders");
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.status === 401) {
        navigate("/login");
        return;
      }
      setCheckoutError("We couldn’t confirm your order. Please try again.");
    } finally {
      activeCheckout.current = null;
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  return (
    <main className="shop-cart mx-auto max-w-screen-2xl px-4 pb-10 pt-6 text-slate-950 sm:px-8 sm:pt-8">
      <div className="mb-6 flex items-center justify-between gap-4 rounded-xl bg-blue-50 px-4 py-5 sm:mb-8 sm:px-6">
        <h1 className="border-l-4 border-blue-600 pl-3 text-xl font-bold tracking-tight sm:text-3xl">
          Cart
        </h1>
        <span aria-live="polite" className="shrink-0 text-sm font-medium text-slate-600 sm:text-base">
          {cartQuantities} {cartQuantities === 1 ? "item" : "items"}
        </span>
      </div>
      {cartQuantities > 0 ? (
        <fieldset disabled={isSubmitting} className="grid min-w-0 gap-6">
          <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white" tabIndex={0} role="region" aria-label="Cart items">
            <table className="w-full min-w-[40rem] text-left text-sm sm:text-base">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th scope="col" className="w-[34%] px-4 py-3">Product</th>
                  <th scope="col" className="w-[36%] px-4 py-3">Description</th>
                  <th scope="col" className="w-[15%] px-4 py-3 text-center">Quantity</th>
                  <th scope="col" className="w-[15%] px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {cart?.map((product) => (
                  <CartRow key={product.id} product={product} priceFormat={cartPrice} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="w-full rounded-2xl border border-slate-300 bg-white p-4 sm:max-w-sm sm:justify-self-end sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-4 text-xl font-bold">
              <span>Total</span>
              <span className="tabular-nums">{cartPrice.format(totalPrice)}</span>
            </div>
            <button
              type="button"
              className="btn w-full rounded-xl border-slate-950 bg-slate-950 text-white hover:border-slate-800 hover:bg-slate-800"
              onClick={placeOrderHandle}
            >
              {isSubmitting ? "Placing order…" : "Place order"}
            </button>
            {checkoutError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {checkoutError}
              </p>
            )}
          </div>
        </fieldset>
      ) : (
        <p className="rounded-2xl border border-slate-200 px-5 py-8 text-center text-slate-600">
          There are no products in the cart.
        </p>
      )}
    </main>
  );
};

export default Cart;
