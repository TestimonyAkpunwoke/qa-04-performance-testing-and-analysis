import { sleep } from "k6";
import { runBookingWorkload } from "./helpers/workload.js";

export const options = {
  vus: 10,
  duration: "10m",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<100"],
    checks: ["rate>=0.99"]
  }
};

export default function () {
  runBookingWorkload();
  sleep(1);
}