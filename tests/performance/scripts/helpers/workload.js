import http from "k6/http";
import { check } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

function randomBookingId() {
  // The seed script creates booking IDs 1–10,000.
  return Math.floor(Math.random() * 10000) + 1;
}

function bookingPayload() {
  return {
    customer_name: `k6-user-${__VU}-${__ITER}`,
    email: `k6-${__VU}-${__ITER}-${Date.now()}@example.com`,
    check_in: "2027-06-01",
    check_out: "2027-06-04",
    total_price: 250.00,
    status: "confirmed"
  };
}

export function runBookingWorkload() {
  const choice = Math.random();

  // 80% paginated-list requests.
  if (choice < 0.8) {
    const offset = Math.floor(Math.random() * 500);

    const response = http.get(
      `${BASE_URL}/bookings?limit=20&offset=${offset}`
    );

    check(response, {
      "booking list returns HTTP 200": (r) => r.status === 200,
      "booking list contains data array": (r) =>
        Array.isArray(r.json("data")),
      "booking list contains count": (r) =>
        typeof r.json("count") === "number",
      "booking list contains booking fields": (r) => {
        const data = r.json("data");

        return data.length === 0 ||
          (
            data[0].id !== undefined &&
            typeof data[0].customer_name === "string" &&
            typeof data[0].email === "string"
          );
      }
    });

    return;
  }

  // 10% individual-booking requests using varied IDs.
  if (choice < 0.9) {
    const bookingId = randomBookingId();

    const response = http.get(
      `${BASE_URL}/bookings/${bookingId}`
    );

    check(response, {
      "booking detail returns HTTP 200": (r) => r.status === 200,
      "booking detail returns requested ID": (r) =>
        String(r.json("id")) === String(bookingId),
      "booking detail contains customer name": (r) =>
        typeof r.json("customer_name") === "string",
      "booking detail contains email": (r) =>
        typeof r.json("email") === "string",
      "booking detail contains valid price": (r) =>
        Number(r.json("total_price")) >= 0
    });

    return;
  }

  // 10% write workload: create a booking, verify it, then delete it.
  const payload = bookingPayload();

  const createResponse = http.post(
    `${BASE_URL}/bookings`,
    JSON.stringify(payload),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  const created = check(createResponse, {
    "booking creation returns HTTP 201": (r) => r.status === 201,
    "created booking has an ID": (r) =>
      r.json("id") !== undefined && r.json("id") !== null,
    "created booking preserves customer name": (r) =>
      r.json("customer_name") === payload.customer_name,
    "created booking preserves email": (r) =>
      r.json("email") === payload.email,
    "created booking has non-negative price": (r) =>
      Number(r.json("total_price")) >= 0
  });

  if (!created) {
    return;
  }

  const bookingId = createResponse.json("id");

  const deleteResponse = http.del(
    `${BASE_URL}/bookings/${bookingId}`
  );

  check(deleteResponse, {
    "created booking can be deleted": (r) => r.status === 204
  });
}