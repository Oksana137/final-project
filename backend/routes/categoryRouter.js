import express from "express";
import { adminOnly } from "../middleware/requireAdmin.js";
import {
  getCategories,
  getCategoryByID,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.js";

const categoryRouter = express.Router();

categoryRouter.route("/").get(getCategories).post(adminOnly, createCategory);
categoryRouter
  .route("/:id")
  .get(getCategoryByID)
  .put(adminOnly, updateCategory)
  .delete(adminOnly, deleteCategory);

export default categoryRouter;
