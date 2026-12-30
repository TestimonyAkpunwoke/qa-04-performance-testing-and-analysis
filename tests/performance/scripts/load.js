import { runBookingWorkload } from "./helpers/workload.js";

export const options = {
  scenarios: {
    booking_load: {
      executor: "ramping-arrival-rate",
      startRate: 10,
      timeUnit: "1s",
      preAllocatedVUs: 30,
      maxVUs: 100,
      stages: [
        { duration: "30s", target: 20 },
        { duration: "1m", target: 20 },
        { duration: "30s", target: 40 },
        { duration: "1m", target: 40 },
        { duration: "30s", target: 60 },
        { duration: "1m", target: 60 },
        { duration: "30s", target: 0 }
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