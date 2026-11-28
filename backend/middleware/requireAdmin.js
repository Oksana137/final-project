import User, { ADMIN_ROLE } from "../models/User.js";
import ErrorResponse from "../utils/ErrorResponse.js";
import verifyToken from "./verifyToken.js";

export async function loadUserRole(req, res, next) {
  const unauthorized = new ErrorResponse("Authentication failed. Please log in.", 401);
  if (!Number.isSafeInteger(req.uid) || req.uid < 1) return next(unauthorized);

  try {
    const user = await User.findByPk(req.uid, { attributes: ["role"] });
    if (!user) return next(unauthorized);
    req.userRole = user.role;
  } catch (error) {
    return next(error);
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (req.userRole !== ADMIN_ROLE) {
    return next(new ErrorResponse("Administrator access required.", 403));
  }
  return next();
}

export const adminOnly = [verifyToken, loadUserRole, requireAdmin];
