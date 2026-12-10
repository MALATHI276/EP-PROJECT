import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../auth.js";
import { getProduct, toProduct } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();

function findProductOr404(rawId) {
  const product = getProduct(validate.id(rawId, "Product ID"));

  if (!product) {
    throw new HttpError(404, "Product not found.");
  }

  return product;
}

router.get("/", (req, res) => {
  const products = db
    .prepare("SELECT * FROM products ORDER BY id")
    .all()
    .map(toProduct);

  res.json({ products });
});

router.get("/:id", (req, res) => {
  res.json({ product: findProductOr404(req.params.id) });
});

router.post("/", requireAdmin, (req, res) => {
  const details = validate.product(req.body);

  const result = db
    .prepare(
      `INSERT INTO products (name, description, price, weight, image)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(details.name, details.description, details.price, details.weight, details.image);

  res.status(201).json({ product: getProduct(result.lastInsertRowid) });
});

router.put("/:id", requireAdmin, (req, res) => {
  const existing = findProductOr404(req.params.id);
  const details = validate.product(req.body);

  db.prepare(
    `UPDATE products
     SET name = ?, description = ?, price = ?, weight = ?, image = ?
     WHERE id = ?`
  ).run(
    details.name,
    details.description,
    details.price,
    details.weight,
    details.image,
    existing.id
  );

  res.json({ product: getProduct(existing.id) });
});

router.delete("/:id", requireAdmin, (req, res) => {
  const existing = findProductOr404(req.params.id);
  db.prepare("DELETE FROM products WHERE id = ?").run(existing.id);
  res.json({ message: "Product deleted." });
});

export default router;
