import { SignJWT, jwtVerify } from "jose";
const key = new TextEncoder().encode(process.env.AUTH_SECRET ?? "");
export const sign = (sub: string) =>
  new SignJWT({ sub }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("12h").sign(key);
export const verify = async (t: string) => {
  try { return (await jwtVerify(t, key)).payload; } catch { return null; }
};
