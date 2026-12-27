import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    booking_spike: {
      executor: "ramping-vus",
      startVUs: 5,
      stages: [
        { duration: "30s", target: 5 },
        { duration: "10s", target: 150 },
        { duration: "1m", target: 150 },
        { duration: "10s", target: 5 },
        { duration: "30s", target: 5 }
      ]
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"]
  }
};

const BASE_URL = "http://localhost:3000";

export default function () {
  const isListRequest = Math.random() < 0.8;

  const response = isListRequest
    ? http.get(`${BASE_URL}/bookings?limit=20`)
    : http.get(`${BASE_URL}/bookings/1`);

  check(response, {
    "booking request returns 200": (r) => r.status === 200
  });

  sleep(1);
}
