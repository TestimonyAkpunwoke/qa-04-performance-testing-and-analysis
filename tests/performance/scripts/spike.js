import { runBookingWorkload } from "./helpers/workload.js";

export const options = {
  scenarios: {
    booking_spike: {
      executor: "ramping-arrival-rate",
      startRate: 20,
      timeUnit: "1s",
      preAllocatedVUs: 50,
      maxVUs: 200,
      stages: [
        { duration: "30s", target: 20 },
        { duration: "10s", target: 150 },
        { duration: "1m", target: 150 },
        { duration: "10s", target: 20 },
        { duration: "30s", target: 20 }
      ]
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<100"],
    checks: ["rate>=0.99"]
  }
};

export default function () {
  runBookingWorkload();
}