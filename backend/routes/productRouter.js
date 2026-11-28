import express from "express";
import { adminOnly } from "../middleware/requireAdmin.js";
import {
  getProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/product.js";

const router = express.Router();

router.route("/").get(getProducts).post(adminOnly, createProduct);
router
  .route("/:id")
  .get(getProductById)
  .put(adminOnly, updateProduct)
  .delete(adminOnly, deleteProduct);

export default router;
