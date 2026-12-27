import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    booking_load: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 10 },
        { duration: "1m", target: 10 },
        { duration: "30s", target: 25 },
        { duration: "1m", target: 25 },
        { duration: "30s", target: 50 },
        { duration: "1m", target: 50 },
        { duration: "30s", target: 0 }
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
