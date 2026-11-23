import { useEffect, useState } from "react";
import { fetchOrders } from "../units/network";
import OrderRow from "../components/OrderRow";
import { useNavigate } from "react-router-dom";

const Orders = () => {
  const [orders, setOrders] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    const options = {
      signal: controller.signal,
      headers: {
        authorization: localStorage.getItem("token"),
      },
    };

    fetchOrders(options)
      .then((data) => setOrders(data))
      .catch((error) => {
        console.error("Error fetching orders:", error.message);
        if (error.status === 401) {
          navigate("/login");
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main className="shop-orders mx-auto max-w-screen-2xl px-4 pb-10 pt-6 text-slate-950 sm:px-8 sm:pt-8">
      <div className="mb-6 rounded-xl bg-blue-50 px-4 py-5 sm:mb-8 sm:px-6">
        <h1 className="border-l-4 border-blue-600 pl-3 text-xl font-bold tracking-tight sm:text-3xl">
          Orders
        </h1>
      </div>
      {orders?.length ? (
        <div className="grid gap-4 sm:gap-6">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-slate-200 px-5 py-8 text-center text-slate-600">
          There are no orders.
        </p>
      )}
    </main>
  );
};

export default Orders;
