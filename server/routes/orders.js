import { Router } from "express";
import db from "../db.js";
import { requireCustomer } from "../auth.js";
import { getCart, getOrder, getOrdersForUser } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();

router.use(requireCustomer);

const createOrder = db.transaction((user, billing, utrNumber, proof, expectedTotal) => {
  const items = getCart(user.id);

  if (items.length === 0) {
    throw new HttpError(400, "Your cart is empty.");
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (expectedTotal !== undefined && Number(expectedTotal) !== total) {
    throw new HttpError(
      409,
      `Your cart total has changed to ₹${total}. Please review your cart before paying.`
    );
  }

  const result = db
    .prepare(
      `INSERT INTO orders (
        user_id, customer_name,
        billing_full_name, billing_email, billing_phone,
        billing_address, billing_city, billing_state, billing_pincode,
        total, utr_number,
        payment_proof_name, payment_proof_type, payment_proof_data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      user.id,
      user.full_name,
      billing.fullName,
      billing.email,
      billing.phone,
      billing.address,
      billing.city,
      billing.state,
      billing.pincode,
      total,
      utrNumber,
      proof.name,
      proof.type,
      proof.dataUrl
    );

  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, product_id, name, price, weight, image, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  for (const item of items) {
    insertItem.run(
      result.lastInsertRowid,
      item.id,
      item.name,
      item.price,
      item.weight,
      item.image,
      item.quantity
    );
  }

  db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(user.id);

  return result.lastInsertRowid;
});

router.get("/", (req, res) => {
  res.json({ orders: getOrdersForUser(req.user.id) });
});

router.post("/", (req, res) => {
  const billingInput = req.body.billingDetails || {};
  const billing = {
    ...validate.address(billingInput),
    email: validate.email(billingInput.email),
  };
  const utrNumber = validate.requiredText(
    req.body.utrNumber,
    "UTR or payment reference number",
    50
  );
  const proof = validate.paymentProof(req.body.paymentProof);

  const orderId = createOrder(
    req.user,
    billing,
    utrNumber,
    proof,
    req.body.expectedTotal
  );

  res
    .status(201)
    .json({ order: getOrder(orderId) });
});

export default router;
