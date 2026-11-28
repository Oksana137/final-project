import { readFile } from "node:fs/promises";
import "../models/associations.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import sequelize from "./server.js";

const categories = JSON.parse(await readFile(new URL("../data/Category.json", import.meta.url)));
const products = JSON.parse(await readFile(new URL("../data/Product.json", import.meta.url)));

try {
  await sequelize.sync();
  await sequelize.transaction(async (transaction) => {
    const categoryIds = new Map();
    for (const { id, name } of categories) {
      const [category] = await Category.findOrCreate({ where: { name }, transaction });
      categoryIds.set(id, category.id);
    }

    for (const { name, description, price, categoryId, image } of products) {
      await Product.findOrCreate({
        where: { name, categoryId: categoryIds.get(categoryId) },
        defaults: { description, price, image },
        transaction,
      });
    }
  });
  console.log("Demo catalog is ready.");
} finally {
  await sequelize.close();
}
