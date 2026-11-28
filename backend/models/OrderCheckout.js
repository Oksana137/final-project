import { DataTypes } from "sequelize";
import sequelize from "../db/server.js";
import Order from "./Order.js";
import User from "./User.js";

const OrderCheckout = sequelize.define(
  "OrderCheckout",
  {
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      references: { model: User, key: "id" },
      onDelete: "CASCADE",
    },
    key: {
      type: DataTypes.STRING(128),
      primaryKey: true,
    },
    fingerprint: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    orderId: {
      type: DataTypes.INTEGER,
      references: { model: Order, key: "id" },
      onDelete: "SET NULL",
    },
  },
  { timestamps: false }
);

export default OrderCheckout;
