import User, { ADMIN_ROLE } from "../models/User.js";
import sequelize from "./server.js";

try {
  const email = process.argv[2]?.trim();
  if (!email || process.argv.length !== 3) {
    throw new Error("Usage: npm run admin:grant -- <registered-email>");
  }

  const [updated] = await User.update({ role: ADMIN_ROLE }, { where: { email } });
  if (updated === 0) throw new Error("No registered account matches that email.");
  console.log("Administrator role granted.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
