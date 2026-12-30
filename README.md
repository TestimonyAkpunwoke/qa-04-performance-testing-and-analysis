# QA Project 4: Performance Testing and Analysis

A practical performance-testing project using k6 to evaluate the responsiveness, reliability, and workload behaviour of a locally deployed Booking API backed by PostgreSQL.

The project demonstrates workload modelling, performance benchmarking, load testing, stress testing, spike testing, endurance testing, automated quality thresholds, and CI smoke testing.

## 1. Project Objectives

The objectives of this project are to:

- Establish a measurable performance baseline.
- Evaluate API responsiveness under increasing workloads.
- Assess system behaviour during stress and sudden traffic spikes.
- Evaluate stability during sustained execution.
- Validate API functionality while generating performance load.
- Define measurable performance acceptance criteria.
- Integrate performance smoke testing into GitHub Actions.
- Preserve test evidence and document engineering limitations.

## 2. System Architecture

The system under test consists of:

- Express and TypeScript Booking API.
- PostgreSQL 16 database.
- 10,000 seeded synthetic booking records.
- PostgreSQL connection pool configured with a maximum of 10 connections.
- k6 performance-testing engine.

### Architecture flow

```text
                  k6 Test Runner
                        |
                        |
             HTTP workload generation
                        |
                        v
                Express Booking API
                   Port 3000
                        |
                        |
                PostgreSQL Pool
                        |
                        v
                 PostgreSQL 16
                   Port 5433
                        |
                        v
                 Booking Database
                  10,000 records
```

The application and database run locally using Docker/Colima for the PostgreSQL environment.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express | API framework |
| TypeScript | Application implementation |
| PostgreSQL 16 | Relational database |
| Docker Compose | Database container orchestration |
| Colima | Local container runtime |
| k6 2.4.0 | Performance testing |
| GitHub Actions | CI automation |
| macOS Sequoia | Local test environment |

### Test environment

- Machine: MacBook Pro 2019 Intel
- Architecture: x86_64
- Memory: 16 GB RAM
- Operating system: macOS Sequoia 15.8.3
- API port: 3000
- PostgreSQL host port: 5433
- Database records: 10,000 synthetic bookings

These results represent a local development benchmark, not a production infrastructure benchmark.

## 4. API Capabilities

The Booking API supports:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Application health |
| GET | `/health/db` | Database connectivity |
| GET | `/bookings` | Paginated booking retrieval |
| GET | `/bookings/:id` | Retrieve individual booking |
| POST | `/bookings` | Create booking |
| PUT | `/bookings/:id` | Replace booking |
| PATCH | `/bookings/:id` | Partially update booking |
| DELETE | `/bookings/:id` | Delete booking |

The list endpoint supports pagination using `limit` and `offset`.

## 5. Workload Design

The revised workload uses a mixed API workload rather than testing only read operations.

### Request distribution

| Operation | Workload share |
|---|---:|
| Paginated booking list | 80% |
| Individual booking retrieval | 10% |
| Booking creation and deletion | 10% |

The write workload creates a booking, validates the response, and deletes the created booking.

This provides coverage of read and write behaviour while keeping the test data reasonably controlled.

### Workload profiles

| Test | Configuration | Purpose |
|---|---|---|
| Smoke | 1 VU, 30 seconds | Rapid functional and performance verification |
| Baseline | 1 VU, 1 minute, 1-second think time | Establish normal-load performance |
| Load | Arrival rate ramps from 10 to 60 iterations/second | Evaluate increasing expected traffic |
| Stress | Arrival rate ramps from 20 to 200 iterations/second | Evaluate behaviour under aggressive load |
| Spike | Arrival rate rises from 20 to 150 iterations/second | Evaluate response to sudden traffic increases |
| Endurance | 10 VUs, 10 minutes, 1-second think time | Evaluate sustained stability |

**Important workload distinction:** Load, stress, and spike use the `ramping-arrival-rate` executor. Their targets represent iterations per second, not concurrent virtual users.

The smoke profile runs continuously without a think-time delay. It is a rapid local test, not a realistic end-user behaviour simulation.

## 6. Performance Acceptance Criteria

The revised workload uses the following thresholds:

| Metric | Acceptance criterion |
|---|---|
| HTTP request failure rate | Below 1% |
| HTTP request duration p95 | Below 100 ms |
| Check success rate | At least 99% |

These thresholds are project-level acceptance criteria for the local test environment. They are not production service-level objectives.

## 7. Revised Performance Results

The following results were collected after introducing the mixed workload.

| Test | HTTP requests | Requests/sec | p95 latency | HTTP failures | Check success |
|---|---:|---:|---:|---:|---:|
| Smoke | 11,918 | 397.25 | 3.06 ms | 0% | 100% |
| Baseline | 68 | 1.13 | 5.81 ms | 0% | 100% |
| Load | 12,007 | 40.02 | 5.37 ms | 0% | 100% |
| Stress | 30,366 | 112.46 | 4.54 ms | 0% | 100% |
| Spike | 13,089 | 93.49 | 4.57 ms | 0% | 100% |
| Endurance | 6,555 | 10.91 | 7.60 ms | 0% | 100% |

### Key observations

- All six tests recorded zero failed HTTP requests.
- All six tests achieved 100% successful checks.
- All six tests satisfied the configured p95 latency limit.
- The highest observed p95 latency was 7.60 ms during endurance testing.
- The stress test generated approximately 112.46 HTTP requests per second on average across its full execution.
- The spike test generated approximately 93.49 HTTP requests per second on average across its full execution.

The average throughput values include ramp-up, hold, and ramp-down stages. They should not be interpreted as the peak configured arrival rates.

### Historical workload comparison

Earlier test results are preserved in:

`results/archive/legacy-think-time/`

These represent the previous workload design and should not be directly compared with the revised workload as though the two tests used identical conditions.

The historical results are retained for traceability, not as the current benchmark.

## 8. Understanding the Results

### Response time

Response time measures how long the API takes to complete a request.

The p95 value represents the response-time boundary below which approximately 95% of measured requests completed.

For example, an observed p95 of 7.60 ms means approximately 95% of requests completed within 7.60 ms during that test.

### Throughput

Throughput measures the number of HTTP requests processed per second.

Higher throughput is useful only when considered alongside response time, errors, and system resource consumption.

### Checks

Checks validate expected API behaviour, including:

- HTTP status codes.
- Response structure.
- Required booking fields.
- Booking identifiers.
- Valid booking prices.
- Successful creation and deletion.

### Thresholds

Thresholds define measurable pass/fail criteria for a performance test.

A threshold failure causes k6 to return a non-zero exit status, allowing CI to reject an unsuccessful performance run.

## 9. Repository Structure

```text
qa-04-performance-testing-and-analysis/
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   ├── architecture.md
│   ├── performance-test-report.md
│   └── performance-test-strategy.md
│
├── results/
│   ├── archive/
│   │   └── legacy-think-time/
│   ├── baseline/
│   ├── ci-smoke/
│   ├── endurance/
│   ├── load/
│   ├── spike/
│   └── stress/
│
├── src/
│   ├── api/
│   │   └── server.ts
│   └── db/
│       └── pool.ts
│
├── tests/
│   └── performance/
│       └── scripts/
│           ├── helpers/
│           │   └── workload.js
│           ├── baseline.js
│           ├── endurance.js
│           ├── load.js
│           ├── smoke.js
│           ├── spike.js
│           └── stress.js
│
├── .github/
│   └── workflows/
│       └── performance-smoke.yml
│
├── .env.example
├── docker-compose.yml
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## 10. Getting Started

### Prerequisites

Install or configure:

- Node.js and npm.
- Docker and Docker Compose.
- k6.
- PostgreSQL client tools, if needed for local database inspection.

### Step 1: Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure the local database credentials.

Do not commit `.env` or expose real credentials in the repository.

### Step 2: Start PostgreSQL

```bash
docker compose up -d
docker compose ps
```

### Step 3: Initialize the database

Load the environment variables into the current terminal:

```bash
set -a
source .env
set +a
```

Initialize the schema:

```bash
docker exec -i qa04-postgres \
  psql -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  -v ON_ERROR_STOP=1 \
  < database/schema.sql
```

Load the synthetic booking records:

```bash
docker exec -i qa04-postgres \
  psql -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  -v ON_ERROR_STOP=1 \
  < database/seed.sql
```

### Step 4: Install dependencies and build

```bash
npm ci
npm run typecheck
npm run build
```

### Step 5: Start the API

```bash
npm start
```

Keep the API terminal running.

### Step 6: Verify the application

Open another terminal:

```bash
curl -i http://localhost:3000/health
```

```bash
curl -i http://localhost:3000/health/db
```

Both endpoints should return HTTP 200.

Verify the booking list:

```bash
curl "http://localhost:3000/bookings?limit=2"
```

## 11. Running Performance Tests

Run the tests from the repository root.

### Smoke

```bash
k6 run \
  --summary-export=results/ci-smoke/ci-smoke-summary.json \
  tests/performance/scripts/smoke.js
```

### Baseline

```bash
k6 run \
  --summary-export=results/baseline/baseline-summary.json \
  tests/performance/scripts/baseline.js
```

### Load

```bash
k6 run \
  --summary-export=results/load/load-summary.json \
  tests/performance/scripts/load.js
```

### Stress

```bash
k6 run \
  --summary-export=results/stress/stress-summary.json \
  tests/performance/scripts/stress.js
```

### Spike

```bash
k6 run \
  --summary-export=results/spike/spike-summary.json \
  tests/performance/scripts/spike.js
```

### Endurance

```bash
k6 run \
  --summary-export=results/endurance/endurance-summary.json \
  tests/performance/scripts/endurance.js
```

A test should be treated as successful only when its configured thresholds pass.

## 12. Continuous Integration

The repository includes a GitHub Actions workflow:

`.github/workflows/performance-smoke.yml`

The workflow is designed to:

1. Check out the repository.
2. Set up Node.js.
3. Start PostgreSQL as a service.
4. Initialize the database schema and synthetic data.
5. Build the API.
6. Start the API.
7. Wait for database health verification.
8. Execute the k6 smoke test.
9. Upload the smoke summary as a workflow artifact.

The artifact is named:

`performance-smoke-results`

Artifact retention is configured for 30 days.

The local smoke run has passed its configured thresholds. The revised scripts still require a fresh GitHub Actions execution after being committed to verify the updated CI workflow against the revised workload.

## 13. Limitations

The project has several limitations:

- Tests run on a local development machine.
- Docker/Colima resource allocation influences the observed results.
- Synthetic data does not represent every production data distribution.
- The mixed workload remains predominantly read-oriented.
- The smoke test uses continuous execution without realistic user think time.
- The results do not establish production capacity.
- A confirmed saturation point has not been identified.
- Detailed time-series CPU, memory, and database resource measurements are not sufficient to establish all possible bottlenecks.
- The revised and historical workloads use different workload models.

These limitations should be considered when interpreting the results.

## 14. Future Improvements

Potential extensions include:

- Add more realistic user think-time distributions.
- Expand write-heavy and mixed transaction scenarios.
- Increase dataset sizes and evaluate query performance.
- Capture CPU, memory, connection-pool, and database metrics over time.
- Run tests on a dedicated remote environment.
- Identify the system's breaking point through controlled capacity testing.
- Establish production-oriented SLOs.
- Add historical performance trend comparisons.
- Integrate performance regression detection into CI.

## 15. Conclusion

This project demonstrates an end-to-end performance-testing approach for a TypeScript Booking API backed by PostgreSQL.

It covers baseline, load, stress, spike, endurance, and smoke testing; combines functional checks with performance thresholds; preserves machine-readable evidence; and provides a foundation for automated performance validation through GitHub Actions.

The revised tests recorded zero HTTP failures and 100% successful checks, with p95 response times below the configured 100 ms acceptance threshold.

The results provide a useful local performance benchmark while clearly documenting the limitations of the test environment and workload model.
