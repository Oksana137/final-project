import User from "../models/User.js";
import sequelize from "./server.js";

try {
  const queryInterface = sequelize.getQueryInterface();
  const added = await sequelize.transaction(async (transaction) => {
    await sequelize.query('LOCK TABLE "User" IN ACCESS EXCLUSIVE MODE', { transaction });
    const tableName = User.getTableName();
    const columns = await queryInterface.describeTable(tableName, { transaction });
    if (columns.role) return false;

    await queryInterface.addColumn(tableName, "role", User.getAttributes().role, { transaction });
    return true;
  });
  console.log(added ? "Added user roles." : "User roles are already available.");
} finally {
  await sequelize.close();
}
