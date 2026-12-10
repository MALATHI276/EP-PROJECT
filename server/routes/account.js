import { Router } from "express";
import db from "../db.js";
import { requireCustomer } from "../auth.js";
import { deleteCustomer, getAddresses, toUser } from "../serializers.js";
import * as validate from "../validation.js";
import { HttpError } from "../validation.js";

const router = Router();

router.use(requireCustomer);

function ownedAddressId(req) {
  const addressId = validate.id(req.params.id, "Address ID");
  const address = db
    .prepare("SELECT id FROM addresses WHERE id = ? AND user_id = ?")
    .get(addressId, req.user.id);

  if (!address) {
    throw new HttpError(404, "Address not found.");
  }

  return addressId;
}

router.put("/profile", (req, res) => {
  const fullName = validate.requiredText(req.body.fullName, "Full name", 100);
  const email = validate.email(req.body.email);
  const phone = validate.phone(req.body.phone);

  const emailTaken = db
    .prepare(
      "SELECT id FROM users WHERE email = ? AND role = 'customer' AND id != ?"
    )
    .get(email, req.user.id);

  if (emailTaken) {
    throw new HttpError(409, "This email is already registered to another account.");
  }

  db.prepare(
    "UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?"
  ).run(fullName, email, phone, req.user.id);

  db.prepare(
    "UPDATE orders SET customer_name = ? WHERE user_id = ?"
  ).run(fullName, req.user.id);

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  res.json({ user: toUser(user) });
});

router.delete("/", (req, res) => {
  deleteCustomer(req.user.id);
  res.json({ message: "Your customer account has been deleted." });
});

router.get("/addresses", (req, res) => {
  res.json({ addresses: getAddresses(req.user.id) });
});

router.post("/addresses", (req, res) => {
  const address = validate.address(req.body);

  db.prepare(
    `INSERT INTO addresses (user_id, full_name, phone, address, city, state, pincode)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.user.id,
    address.fullName,
    address.phone,
    address.address,
    address.city,
    address.state,
    address.pincode
  );

  res.status(201).json({ addresses: getAddresses(req.user.id) });
});

router.put("/addresses/:id", (req, res) => {
  const addressId = ownedAddressId(req);
  const address = validate.address(req.body);

  db.prepare(
    `UPDATE addresses
     SET full_name = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ?
     WHERE id = ?`
  ).run(
    address.fullName,
    address.phone,
    address.address,
    address.city,
    address.state,
    address.pincode,
    addressId
  );

  res.json({ addresses: getAddresses(req.user.id) });
});

router.delete("/addresses/:id", (req, res) => {
  const addressId = ownedAddressId(req);
  db.prepare("DELETE FROM addresses WHERE id = ?").run(addressId);
  res.json({ addresses: getAddresses(req.user.id) });
});

export default router;
