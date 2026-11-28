import { DataTypes } from "sequelize";
import sequelize from "../db/server.js";

export const USER_ROLE = "user";
export const ADMIN_ROLE = "admin";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(USER_ROLE, ADMIN_ROLE),
      allowNull: false,
      defaultValue: USER_ROLE,
    },
  },
  {
    timestamps: false,
  }
);

export default User;
