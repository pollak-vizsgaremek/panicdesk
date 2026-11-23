import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      email: user.email,
      role: user.role,
      tokenType: "access",
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      subject: user.id,
      algorithm: "HS256",
      issuer: process.env.JWT_ISSUER,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
    },
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      tokenType: "refresh",
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      subject: user.id,
      algorithm: "HS256",
      issuer: process.env.JWT_ISSUER,
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
      jwtid: crypto.randomBytes(20).toString("hex"),
    },
  );
};

export { generateAccessToken, generateRefreshToken };
