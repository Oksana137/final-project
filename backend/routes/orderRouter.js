import express from "express";
import verifyToken from "../middleware/verifyToken.js";
import { adminOnly, loadUserRole } from "../middleware/requireAdmin.js";
import {
  getOrders,
  getOrderByID,
  createOrder,
  updateOrder,
  deleteOrder,
} from "../controllers/order.js";

const orderRouter = express.Router();

orderRouter.route("/").get(verifyToken, getOrders).post(verifyToken, createOrder);
orderRouter
  .route("/:id")
  .get(verifyToken, loadUserRole, getOrderByID)
  .put(adminOnly, updateOrder)
  .delete(adminOnly, deleteOrder);

export default orderRouter;
