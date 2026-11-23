import ProductOrderRow from "../components/ProductOrderRow";

const orderPrice = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
});

const OrderRow = ({ order }) => {
  const options = { day: "numeric", month: "long", year: "numeric" };
  const date = new Date(order.date);
  const formattedDate = date.toLocaleDateString("en-GB", options);

  return (
    <div className="collapse collapse-arrow rounded-2xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-500">
      <input type="radio" name="my-accordion-2" aria-label={`Order #${order.id}`} />
      <div className="collapse-title py-4 pl-4 pr-12 after:right-5 sm:py-5 sm:pl-6 sm:pr-16 sm:after:right-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
            <span className="text-lg font-bold sm:text-2xl">Order #{order.id}</span>
            <span className="text-sm text-slate-600 sm:border-l sm:border-slate-300 sm:pl-5 sm:text-base">
              {formattedDate}
            </span>
          </div>
          <span className="shrink-0 text-lg font-bold tabular-nums sm:text-2xl">
            <span className="sr-only">Order total </span>
            {orderPrice.format(order.total)}
          </span>
        </div>
      </div>
      <div className="collapse-content px-4 sm:px-6">
        <div className="overflow-x-auto rounded-xl border border-slate-200" tabIndex={0} role="region" aria-label={`Items in order #${order.id}`}>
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
              {order.products &&
                order.products.map((product) => (
                  <ProductOrderRow key={product.id} product={product} priceFormat={orderPrice} />
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderRow;
