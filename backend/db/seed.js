import { readFile } from "node:fs/promises";
import "../models/associations.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import sequelize from "./server.js";

const productImages = new Map([
  [3, "samsung-galaxy.jpg"],
  [4, "iphone15pro.jpg"],
  [5, "mbp16.jpg"],
  [6, "dell-xps-13.jpg"],
  [7, "apple-watch-series.jpg"],
  [8, "fitbit-charge-6.jpg"],
  [9, "ipad-pro-12-9.jpg"],
  [10, "kindle-paperwhite.jpg"],
  [11, "google-nest-thermostat.jpg"],
]);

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

    for (const { id, name, description, price, categoryId } of products) {
      const image = productImages.get(id);
      if (!image) continue;
      await Product.findOrCreate({
        where: { name, categoryId: categoryIds.get(categoryId) },
        defaults: { description, price, image: `/img/${image}` },
        transaction,
      });
    }
  });
  console.log("Demo catalog is ready.");
} finally {
  await sequelize.close();
}
