import { useState } from "react";
import Counter from "./Counter";

const CartRow = ({ product, priceFormat }) => {
  const [isInCart, setIsInCart] = useState(true);

  return (
    isInCart && (
      <tr key={product.id}>
        <td className="p-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <figure className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 p-1 sm:h-20 sm:w-20">
              {product.image && (
                <img
                  className="h-full w-full object-contain"
                  src={import.meta.env.VITE_API_URL + product.image}
                  alt=""
                />
              )}
            </figure>
            <div>
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm text-slate-600">{priceFormat.format(product.price)}</p>
            </div>
          </div>
        </td>
        <td className="p-4 text-slate-600">{product.description}</td>
        <td className="cart-quantity p-4 text-center">
          <Counter
            product={product}
            setIsInCart={setIsInCart}
          />
        </td>
        <td className="p-4 text-right font-medium tabular-nums">
          {priceFormat.format(product.amount * product.price)}
        </td>
      </tr>
    )
  );
};

export default CartRow;
