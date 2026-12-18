import { type Request, type Response, type NextFunction } from "express";

import jwt from "jsonwebtoken";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = req.cookies?.access_token;

  if (!token) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is missing");
    }

    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string" || !decoded.sub) {
      res.status(401).json({
        message: "Invalid token",
      });
      return;
    }

    req.userId = Number(decoded.sub);

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}
