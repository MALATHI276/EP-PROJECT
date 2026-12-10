import { Router } from "express";
import db from "../db.js";
import { requireCustomer } from "../auth.js";
import { getCart, getProduct } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();

router.use(requireCustomer);

function cartItem(userId, productId) {
  return db
    .prepare("SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?")
    .get(userId, productId);
}

router.get("/", (req, res) => {
  res.json({ items: getCart(req.user.id) });
});

router.post("/", (req, res) => {
  const productId = validate.id(req.body.productId, "Product ID");
  const quantity = validate.quantity(req.body.quantity ?? 1);

  if (!getProduct(productId)) {
    throw new HttpError(404, "Product not found.");
  }

  const existing = cartItem(req.user.id, productId);
  const newQuantity = (existing?.quantity || 0) + quantity;

  if (newQuantity > 99) {
    throw new HttpError(400, "You can add up to 99 of each product.");
  }

  db.prepare(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity`
  ).run(req.user.id, productId, newQuantity);

  res.status(existing ? 200 : 201).json({ items: getCart(req.user.id) });
});

router.put("/", (req, res) => {
  const productId = validate.id(req.body.productId, "Product ID");
  const quantity = validate.quantity(req.body.quantity);

  if (!cartItem(req.user.id, productId)) {
    throw new HttpError(404, "This product is not in your cart.");
  }

  db.prepare(
    "UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?"
  ).run(quantity, req.user.id, productId);

  res.json({ items: getCart(req.user.id) });
});

router.delete("/", (req, res) => {
  const rawProductId = req.body?.productId ?? req.query.productId;

  if (rawProductId === undefined) {
    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user.id);
    return res.json({ items: [] });
  }

  const productId = validate.id(rawProductId, "Product ID");

  if (!cartItem(req.user.id, productId)) {
    throw new HttpError(404, "This product is not in your cart.");
  }

  db.prepare(
    "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?"
  ).run(req.user.id, productId);

  res.json({ items: getCart(req.user.id) });
});

export default router;
