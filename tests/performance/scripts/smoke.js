import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"]
  }
};

const BASE_URL = "http://localhost:3000";

export default function () {
  const listResponse = http.get(
    `${BASE_URL}/bookings?limit=20`
  );

  check(listResponse, {
    "booking list returns 200": (r) => r.status === 200,
    "booking list returns data": (r) => {
      const body = r.json();
      return body.data && body.data.length > 0;
    }
  });

  const detailResponse = http.get(
    `${BASE_URL}/bookings/1`
  );

  check(detailResponse, {
    "booking detail returns 200": (r) => r.status === 200,
    "booking detail returns correct ID": (r) => {
      return r.json("id") === "1";
    }
  });

  sleep(1);
}
