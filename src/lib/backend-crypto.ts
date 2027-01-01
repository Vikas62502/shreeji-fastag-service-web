import CryptoJS from "crypto-js";

export function encryptBackendValue(value: string): string {
  const secret = process.env.SECRET_KEY;
  if (!secret) {
    throw new Error("SECRET_KEY is not configured.");
  }
  return CryptoJS.AES.encrypt(value, secret).toString();
}
