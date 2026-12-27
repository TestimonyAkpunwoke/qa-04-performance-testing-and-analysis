import "dotenv/config";
import express from "express";
import { pool } from "../db/pool.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

type BookingStatus = "confirmed" | "cancelled" | "completed";

type BookingFields = {
  customer_name: string;
  email: string;
  check_in: string;
  check_out: string;
  total_price: number;
  status: BookingStatus;
};

const allowedFields = [
  "customer_name",
  "email",
  "check_in",
  "check_out",
  "total_price",
  "status"
] as const;

const columnMap: Record<keyof BookingFields, string> = {
  customer_name: "customer_name",
  email: "email",
  check_in: "check_in",
  check_out: "check_out",
  total_price: "total_price",
  status: "status"
};

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function validateBookingPayload(
  body: unknown,
  requiredFields: readonly string[]
): { data?: Partial<BookingFields>; error?: string } {
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return { error: "Request body must be a JSON object" };
  }

  const payload = body as Record<string, unknown>;
  const keys = Object.keys(payload);

  if (keys.length === 0) {
    return { error: "Request body cannot be empty" };
  }

  const unknownFields = keys.filter(
    (key) => !allowedFields.includes(key as typeof allowedFields[number])
  );

  if (unknownFields.length > 0) {
    return {
      error: `Unknown fields: ${unknownFields.join(", ")}`
    };
  }

  for (const field of requiredFields) {
    if (!(field in payload)) {
      return { error: `Missing required field: ${field}` };
    }
  }

  const data: Partial<BookingFields> = {};

  if ("customer_name" in payload) {
    const value = payload.customer_name;

    if (
      typeof value !== "string" ||
      value.trim().length < 1 ||
      value.trim().length > 100
    ) {
      return {
        error: "customer_name must be between 1 and 100 characters"
      };
    }

    data.customer_name = value.trim();
  }

  if ("email" in payload) {
    const value = payload.email;

    if (
      typeof value !== "string" ||
      value.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    ) {
      return { error: "A valid email address is required" };
    }

    data.email = value.trim();
  }

  if ("check_in" in payload) {
    const value = payload.check_in;

    if (typeof value !== "string" || !isValidDate(value)) {
      return { error: "check_in must be a valid YYYY-MM-DD date" };
    }

    data.check_in = value;
  }

  if ("check_out" in payload) {
    const value = payload.check_out;

    if (typeof value !== "string" || !isValidDate(value)) {
      return { error: "check_out must be a valid YYYY-MM-DD date" };
    }

    data.check_out = value;
  }

  if (
    data.check_in &&
    data.check_out &&
    data.check_out <= data.check_in
  ) {
    return { error: "check_out must be later than check_in" };
  }

  if ("total_price" in payload) {
    const value = payload.total_price;

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 99999999.99 ||
      Math.abs(value * 100 - Math.round(value * 100)) > 0.000001
    ) {
      return {
        error: "total_price must be a non-negative number with at most 2 decimal places"
      };
    }

    data.total_price = value;
  }

  if ("status" in payload) {
    const value = payload.status;

    if (
      value !== "confirmed" &&
      value !== "cancelled" &&
      value !== "completed"
    ) {
      return {
        error: "status must be confirmed, cancelled, or completed"
      };
    }

    data.status = value;
  }

  return { data };
}

function handleDatabaseError(
  error: unknown,
  res: express.Response,
  operation: string
): void {
  console.error(`${operation} failed:`, error);

  const dbError = error as { code?: string };

  if (dbError.code === "23505") {
    res.status(409).json({
      error: "A booking already exists for this email and check-in date"
    });
    return;
  }

  if (["23514", "23502", "22P02", "22007", "22003"].includes(dbError.code ?? "")) {
    res.status(400).json({
      error: "Booking data violates a database constraint"
    });
    return;
  }

  res.status(500).json({
    error: `Unable to ${operation.toLowerCase()}`
  });
}

const bookingColumns = `
  id, customer_name, email,
  check_in::text AS check_in,
  check_out::text AS check_out,
  total_price, status, created_at
`;

// Health check.
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "booking-api",
    timestamp: new Date().toISOString()
  });
});

// Database health check.
app.get("/health/db", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database"
    );

    res.status(200).json({
      status: "healthy",
      database: result.rows[0].database
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      status: "unhealthy",
      service: "database"
    });
  }
});

// Retrieve bookings with pagination.
app.get("/bookings", async (req, res) => {
  const limit = Number(req.query.limit ?? 20);
  const offset = Number(req.query.offset ?? 0);

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    res.status(400).json({
      error: "Invalid pagination parameters"
    });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT ${bookingColumns}
       FROM bookings
       ORDER BY id
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.status(200).json({
      count: result.rows.length,
      limit,
      offset,
      data: result.rows
    });
  } catch (error) {
    handleDatabaseError(error, res, "Retrieve bookings");
  }
});

// Retrieve one booking.
app.get("/bookings/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({
      error: "Invalid booking ID"
    });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT ${bookingColumns}
       FROM bookings
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        error: "Booking not found"
      });
      return;
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    handleDatabaseError(error, res, "Retrieve booking");
  }
});

// Create a booking.
app.post("/bookings", async (req, res) => {
  const validation = validateBookingPayload(req.body, [
    "customer_name",
    "email",
    "check_in",
    "check_out",
    "total_price"
  ]);

  if (validation.error || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const data = validation.data;

  try {
    const result = await pool.query(
      `INSERT INTO bookings (
        customer_name, email, check_in,
        check_out, total_price, status
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING ${bookingColumns}`,
      [
        data.customer_name,
        data.email,
        data.check_in,
        data.check_out,
        data.total_price,
        data.status ?? "confirmed"
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    handleDatabaseError(error, res, "Create booking");
  }
});

// Replace an entire booking.
app.put("/bookings/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid booking ID" });
    return;
  }

  const validation = validateBookingPayload(req.body, allowedFields);

  if (validation.error || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const data = validation.data as BookingFields;

  try {
    const result = await pool.query(
      `UPDATE bookings
       SET customer_name = $1,
           email = $2,
           check_in = $3,
           check_out = $4,
           total_price = $5,
           status = $6
       WHERE id = $7
       RETURNING ${bookingColumns}`,
      [
        data.customer_name,
        data.email,
        data.check_in,
        data.check_out,
        data.total_price,
        data.status,
        id
      ]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    handleDatabaseError(error, res, "Update booking");
  }
});

// Partially update a booking.
app.patch("/bookings/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid booking ID" });
    return;
  }

  const validation = validateBookingPayload(req.body, []);

  if (validation.error || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const data = validation.data;
  const fields = Object.keys(data) as (keyof BookingFields)[];

  const assignments = fields
    .map((field, index) => `${columnMap[field]} = $${index + 1}`)
    .join(", ");

  const values = fields.map((field) => data[field]);

  try {
    const result = await pool.query(
      `UPDATE bookings
       SET ${assignments}
       WHERE id = $${fields.length + 1}
       RETURNING ${bookingColumns}`,
      [...values, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    handleDatabaseError(error, res, "Update booking");
  }
});

// Delete a booking.
app.delete("/bookings/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid booking ID" });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM bookings
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.status(204).send();
  } catch (error) {
    handleDatabaseError(error, res, "Delete booking");
  }
});

app.listen(PORT, () => {
  console.log(`Booking API running on http://localhost:${PORT}`);
});
