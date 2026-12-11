export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;
const PINCODE_PATTERN = /^\d{6}$/;

export const ORDER_STATUSES = [
  "Order Placed",
  "Processing",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

export const PAYMENT_PROOF_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024;

export function requiredText(value, label, maxLength = 200) {
  const text = typeof value === "string" ? value.trim() : "";

  if (!text) {
    throw new HttpError(400, `${label} is required.`);
  }

  if (text.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`);
  }

  return text;
}

export function contactMessage(body) {
  const message = requiredText(body.message, "Message", 2000);

  if (message.length < 10) {
    throw new HttpError(400, "Message must contain at least 10 characters.");
  }

  return {
    name: requiredText(body.name, "Name", 100),
    email: email(body.email),
    phone: phone(body.phone),
    message,
  };
}

export function optionalText(value, label, maxLength = 200) {
  if (value === undefined || value === null || value === "") return "";
  return requiredText(String(value), label, maxLength);
}

export function email(value) {
  const text = requiredText(value, "Email address", 254).toLowerCase();

  if (!EMAIL_PATTERN.test(text)) {
    throw new HttpError(400, "Enter a valid email address.");
  }

  return text;
}

export function phone(value) {
  const text = typeof value === "string" ? value.trim() : String(value ?? "");

  if (!PHONE_PATTERN.test(text)) {
    throw new HttpError(400, "Enter a valid 10-digit phone number.");
  }

  return text;
}

export function password(value) {
  if (typeof value !== "string" || value.length < 8) {
    throw new HttpError(400, "Password must contain at least 8 characters.");
  }

  if (value.length > 128) {
    throw new HttpError(400, "Password must be 128 characters or fewer.");
  }

  if (Buffer.byteLength(value, "utf8") > 72) {
    throw new HttpError(400, "Password must be 72 bytes or fewer.");
  }

  if (
    !/[A-Z]/.test(value) ||
    !/[a-z]/.test(value) ||
    !/\d/.test(value) ||
    !/[^A-Za-z0-9]/.test(value)
  ) {
    throw new HttpError(
      400,
      "Password must include at least 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character."
    );
  }

  return value;
}

export function pincode(value) {
  const text = typeof value === "string" ? value.trim() : String(value ?? "");

  if (!PINCODE_PATTERN.test(text)) {
    throw new HttpError(400, "Enter a valid 6-digit PIN code.");
  }

  return text;
}

export function id(value, label = "ID") {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1) {
    throw new HttpError(400, `${label} is invalid.`);
  }

  return number;
}

export function quantity(value) {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1 || number > 99) {
    throw new HttpError(400, "Quantity must be a whole number between 1 and 99.");
  }

  return number;
}

export function price(value) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0 || number > 1000000) {
    throw new HttpError(400, "Enter a valid product price.");
  }

  return Math.round(number * 100) / 100;
}

export function address(body = {}) {
  return {
    fullName: requiredText(body.fullName, "Full name", 100),
    phone: phone(body.phone),
    address: requiredText(body.address, "Address", 500),
    city: requiredText(body.city, "City", 100),
    state: requiredText(body.state, "State", 100),
    pincode: pincode(body.pincode),
  };
}

export function product(body = {}) {
  return {
    name: requiredText(body.name, "Product name", 150),
    description: requiredText(body.description, "Product description", 2000),
    price: price(body.price),
    weight: optionalText(body.weight, "Weight", 50),
    image: optionalText(body.image, "Image", 500) || "/images/moringa-front.jpg",
  };
}

export function paymentProof(value = {}) {
  const name = requiredText(value.name, "Payment proof file name", 255);
  const type = typeof value.type === "string" ? value.type : "";
  const dataUrl = typeof value.dataUrl === "string" ? value.dataUrl : "";

  if (!PAYMENT_PROOF_TYPES.includes(type)) {
    throw new HttpError(400, "Please upload a JPG, PNG, WEBP or PDF file.");
  }

  const prefix = `data:${type};base64,`;

  if (!dataUrl.startsWith(prefix)) {
    throw new HttpError(400, "Please upload your payment screenshot or PDF.");
  }

  const base64 = dataUrl.slice(prefix.length);
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;

  if (bytes <= 0 || !/^[A-Za-z0-9+/]+=*$/.test(base64)) {
    throw new HttpError(400, "The payment proof file is invalid.");
  }

  if (bytes > MAX_PAYMENT_PROOF_BYTES) {
    throw new HttpError(400, "File size must be 5 MB or less.");
  }

  return { name, type, dataUrl };
}
