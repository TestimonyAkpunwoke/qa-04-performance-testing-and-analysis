# QA-04 — Performance Testing and Analysis

A performance-testing project using **k6, Node.js, TypeScript, Express, PostgreSQL, and Docker**. The project evaluates the performance and reliability of a locally hosted booking API under different workload conditions.

## Project Objectives

- Establish baseline API performance.
- Evaluate behaviour under increasing concurrent load.
- Identify potential performance degradation under stress.
- Observe behaviour during sudden traffic spikes.
- Evaluate sustained performance during endurance testing.
- Define measurable performance thresholds and document findings.
- Demonstrate how performance smoke testing can be incorporated into CI.

## System Architecture

```mermaid
flowchart LR
    A[k6 Load Generator] --> B[Express Booking API]
    B --> C[PostgreSQL 16]
    D[Docker / Colima] -. hosts .-> C
```

The API exposes booking endpoints and communicates with PostgreSQL through a connection pool. k6 generates HTTP traffic and collects performance metrics.

## Technology Stack

| Technology | Purpose |
|---|---|
| k6 | Performance and load testing |
| Node.js | API runtime |
| TypeScript | Application implementation |
| Express | HTTP API framework |
| PostgreSQL 16 | Relational database |
| Docker Compose | Database environment |
| Git and GitHub | Version control and portfolio evidence |

## Test Environment

- Operating system: macOS Sequoia 15.8.3
- Architecture: Intel x86_64
- API: Express / TypeScript, port `3000`
- Database: PostgreSQL 16, host port `5433`
- Dataset: 10,000 synthetic bookings
- PostgreSQL connection pool: maximum 10 connections
- k6 version: 2.4.0

The performance tests were executed against a local environment. Results are specific to this environment and should not be interpreted as production capacity measurements.

## API Capabilities

The booking API supports:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/health/db` | Database health check |
| GET | `/bookings` | Retrieve paginated bookings |
| GET | `/bookings/:id` | Retrieve a booking |
| POST | `/bookings` | Create a booking |
| PUT | `/bookings/:id` | Replace a booking |
| PATCH | `/bookings/:id` | Update booking fields |
| DELETE | `/bookings/:id` | Delete a booking |

The API uses parameterized SQL queries and validates incoming booking data.

## Performance Test Profiles

| Test | Workload | Purpose |
|---|---|---|
| Smoke | 1 VU, 30 seconds | Verify basic performance-test readiness |
| Baseline | 1 VU, 1 minute | Establish a reference measurement |
| Load | Up to 50 VUs, 5 minutes | Evaluate expected increasing load |
| Stress | Up to 150 VUs, 5 minutes | Evaluate behaviour under heavier load |
| Spike | 5 to 150 VUs | Observe response to sudden traffic increases |
| Endurance | 10 VUs, 10 minutes | Observe sustained workload behaviour |

The baseline, load, stress, spike, and endurance profiles use an 80% booking-list and 20% booking-detail workload. The smoke profile uses a 50/50 distribution.

A virtual user (VU) represents a simulated user executing the test workload.

## Performance Results

| Test | Peak VUs | Requests | p95 response time | Failed requests |
|---|---:|---:|---:|---:|
| Smoke | 1 | 60 | 7.56 ms | 0% |
| Baseline | 1 | 60 | 6.65 ms | 0% |
| Load | 50 | 7,592 | 10.05 ms | 0% |
| Stress | 150 | 29,092 | 11.10 ms | 0% |
| Spike | 150 | 10,850 | 10.99 ms | 0% |
| Endurance | 10 | 5,962 | 9.47 ms | 0% |

Across the five archived JSON summaries, **53,556 requests** were processed. All recorded checks passed, and no failed HTTP requests were observed.

The smoke test also completed successfully, based on its terminal output. It does not currently have an archived JSON summary.

### Acceptance Thresholds

| Metric | Target | Result |
|---|---:|---|
| p95 response time | Below 500 ms | Passed |
| HTTP failure rate | Below 1% | Passed |
| Check success rate | At least 99% | Passed |
| p99 response time | Below 1,000 ms | Not independently verified in the archived summaries |

The k6 scripts enforce the p95 response-time and HTTP failure-rate thresholds. Check success is evaluated from the recorded results. The archived summaries did not include p99 values, so no p99 pass is claimed.

## Performance Analysis and Key Findings

1. **Response-time consistency:** Observed p95 response times remained low across all completed test profiles. The highest recorded p95 was 11.10 ms during stress testing.
2. **Request reliability:** No failed HTTP requests were recorded in the five archived summaries.
3. **Functional checks:** All recorded k6 checks passed.
4. **Concurrency behaviour:** The API maintained the configured performance thresholds at workloads reaching 150 virtual users.
5. **Saturation assessment:** The tests did not identify a saturation point within the tested workload range. This does not establish the maximum capacity of the application.

The results suggest that the API handled the documented local workloads consistently. However, the absence of failures does not prove the absence of performance bottlenecks.

## Repository Structure

```text
qa-04-performance-testing-and-analysis/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/
│   ├── performance-test-strategy.md
│   └── performance-test-report.md
├── results/
│   ├── baseline/
│   ├── load/
│   ├── stress/
│   ├── spike/
│   └── endurance/
├── src/
│   ├── api/
│   │   └── server.ts
│   └── db/
│       └── pool.ts
├── tests/
│   └── performance/
│       └── scripts/
│           ├── smoke.js
│           ├── baseline.js
│           ├── load.js
│           ├── stress.js
│           ├── spike.js
│           └── endurance.js
├── docker-compose.yml
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Docker with Docker Compose
- Colima or another compatible Docker runtime
- Grafana k6

### 1. Clone the Repository

```bash
git clone https://github.com/TestimonyAkpunwoke/qa-04-performance-testing-and-analysis.git
cd qa-04-performance-testing-and-analysis
```

### 2. Configure Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

Update `.env` with your local PostgreSQL credentials. Do not commit `.env` or publish its contents.

### 3. Start PostgreSQL

```bash
docker compose up -d
docker compose ps
```

Wait until the PostgreSQL container reports healthy.

### 4. Install Dependencies

```bash
npm ci
```

### 5. Build and Start the API

```bash
npm run build
npm run dev
```

The API should be available at `http://localhost:3000`.

### 6. Verify the Services

In another terminal:

```bash
curl -i http://localhost:3000/health
curl -i http://localhost:3000/health/db
```

Both endpoints should return HTTP 200.

### 7. Run Performance Tests

Run individual test profiles from the project root:

```bash
k6 run tests/performance/scripts/smoke.js

k6 run --summary-export=results/baseline/baseline-summary.json tests/performance/scripts/baseline.js

k6 run --summary-export=results/load/load-summary.json tests/performance/scripts/load.js

k6 run --summary-export=results/stress/stress-summary.json tests/performance/scripts/stress.js

k6 run --summary-export=results/spike/spike-summary.json tests/performance/scripts/spike.js

k6 run --summary-export=results/endurance/endurance-summary.json tests/performance/scripts/endurance.js
```

The summary-export paths above correspond to the archived test results. The smoke run was recorded from terminal output and does not currently have an archived JSON summary.

## Documentation and Evidence

- [Performance Test Strategy](docs/performance-test-strategy.md)
- [Performance Test Report](docs/performance-test-report.md)
- [Performance Test Scripts](tests/performance/scripts/)
- [Archived Performance Results](results/)

The test strategy documents workload design, execution profiles, acceptance criteria, and risks. The final report provides detailed results, interpretation, resource observations, recommendations, and limitations.

## Limitations and Future Improvements

### Limitations

- The tests ran locally, not against production infrastructure.
- The load generator and system under test shared the same host, which may influence measurements.
- The workload and dataset were synthetic.
- Resource monitoring was based on post-test snapshots rather than continuous time-series collection.
- Aggregate spike and endurance summaries cannot independently establish recovery behaviour or memory stability over time.
- The tested workload was predominantly read-only.
- The test runs did not identify the application's saturation point.

### Future Improvements

- Introduce continuous CPU, memory, and database monitoring.
- Add write-heavy and mixed read/write workloads.
- Evaluate larger datasets and different database connection-pool configurations.
- Perform query-plan analysis using `EXPLAIN ANALYZE`.
- Capture time-series response-time and resource metrics during spike recovery and endurance testing.
- Extend testing against production-like infrastructure and representative service-level objectives.

## Conclusion

This project demonstrates a structured performance-testing process: defining a strategy, building a controlled system under test, designing multiple workload profiles, collecting measurable results, evaluating thresholds, and documenting findings and limitations.

The results indicate that the local booking API performed consistently within the tested workload range. Further testing and production-like infrastructure would be required before making capacity or scalability claims about a deployed system.