import { createHash } from "node:crypto";
import sequelize from "../db/server.js";
import Order from "../models/Order.js";
import OrderCheckout from "../models/OrderCheckout.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import ProductOrders from "../models/ProductOrders.js";
import { ADMIN_ROLE } from "../models/User.js";
import ErrorReponse from "../utils/ErrorResponse.js";

export const getOrders = async (req, res, next) => {
  try {
    const { uid } = req;
    const orders = await Order.findAll({
      include: [
        {
          model: Product,
          as: "products",
          required: true,
          include: [
            {
              model: Category,
              as: "category",
              required: true,
            },
          ],
        },
      ],
      where: { userId: uid },
    });
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export const getOrderByID = async (req, res, next) => {
  try {
    const { id } = req.params;
    const where = req.userRole === ADMIN_ROLE ? { id } : { id, userId: req.uid };
    const order = await Order.findOne({
      where,
      include: [
        {
          model: Product,
          as: "products",
          required: true,
        },
      ],
    });
    if (!order) {
      throw new ErrorReponse("Order not found.", 404);
    }
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const { uid } = req;
    const { products, total } = req.body;
    if (!Array.isArray(products) || products.length === 0 || !total) {
      throw new ErrorReponse("Products and total are required!", 400);
    }

    const key = req.get("Idempotency-Key");
    if (key !== undefined && (key.length === 0 || key.length > 128)) {
      throw new ErrorReponse("Invalid Idempotency-Key.", 400);
    }

    const { order, replayed } = await sequelize.transaction(async (transaction) => {
      let checkout;

      if (key) {
        const lines = products.map(({ id, quantity }) => [id, quantity]);
        lines.sort((first, second) => first[0] - second[0]);
        const fingerprint = createHash("sha256")
          .update(JSON.stringify([Number(total), lines]))
          .digest("hex");
        const [record, created] = await OrderCheckout.findOrCreate({
          where: { userId: uid, key },
          defaults: { fingerprint },
          transaction,
        });

        if (!created) {
          if (record.fingerprint !== fingerprint) {
            throw new ErrorReponse("This checkout key was used for a different order.", 409);
          }
          const order = await Order.findOne({
            where: { id: record.orderId, userId: uid },
            transaction,
          });
          if (!order) {
            throw new ErrorReponse("The original order has been deleted.", 410);
          }
          return { order, replayed: true };
        }

        checkout = record;
      }

      const order = await Order.create(
        { userId: uid, date: Date.now(), total },
        { transaction }
      );

      for (const product of products) {
        await ProductOrders.create(
          { orderId: order.id, productId: product.id, quantity: product.quantity },
          { transaction }
        );
      }

      if (checkout) {
        await checkout.update({ orderId: order.id }, { transaction });
      }

      return { order, replayed: false };
    });

    res.status(replayed ? 200 : 201).json(order);
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { products, total } = req.body;
    if (!products || !total) {
      throw new ErrorReponse("Products and total are required!", 400);
    }
    const order = await Order.findByPk(id);
    if (!order) throw new ErrorReponse("Order not found", 404);
    const updatedOrder = await order.update(req.body);
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);
    if (!order) throw new ErrorReponse("Order not found", 404);
    await order.destroy();
    res.status(200).json({ message: `Order deleted, id: ${id}` });
  } catch (error) {
    next(error);
  }
};
