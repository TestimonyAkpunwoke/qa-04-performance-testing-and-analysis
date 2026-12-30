# Performance Test Report

## QA Project 4: Performance Testing and Analysis

**System under test:** Booking REST API
**Performance tool:** k6 2.4.0
**API framework:** Express / TypeScript
**Database:** PostgreSQL 16
**Test environment:** Local macOS / Docker / Colima

---

## 1. Executive Summary

This report documents the performance evaluation of a locally deployed Booking API backed by PostgreSQL.

The testing programme included:

- Smoke testing.
- Baseline testing.
- Load testing.
- Stress testing.
- Spike testing.
- Endurance testing.

The revised workload introduced a mixed request profile consisting of booking-list retrieval, individual booking retrieval, and booking creation/deletion.

Across the six revised test executions:

- 74,003 HTTP requests were recorded.
- 67,327 iterations were completed.
- No failed HTTP requests were recorded.
- All functional checks passed.
- The highest observed p95 response time was approximately 7.60 ms.
- All configured performance thresholds passed.

These findings demonstrate strong performance under the tested local conditions. They do not establish production capacity or prove the system's saturation point.

## 2. Test Objectives

The objectives were to:

1. Establish baseline API performance.
2. Evaluate response times under increasing workloads.
3. Assess behaviour under high traffic.
4. Examine recovery behaviour after a sudden traffic increase.
5. Evaluate stability during sustained execution.
6. Validate API responses while performance load was generated.
7. Define measurable performance acceptance criteria.
8. Produce reusable test evidence.
9. Support automated performance smoke testing through CI.

## 3. Test Environment

| Component | Configuration |
|---|---|
| Operating system | macOS Sequoia 15.8.3 |
| Hardware | MacBook Pro 2019 Intel |
| CPU architecture | x86_64 |
| System memory | 16 GB |
| Runtime | Node.js |
| API framework | Express |
| Language | TypeScript |
| Database | PostgreSQL 16 |
| Database runtime | Docker / Colima |
| API port | 3000 |
| PostgreSQL host port | 5433 |
| Database records | 10,000 synthetic bookings |
| Connection pool maximum | 10 |
| Performance tool | k6 2.4.0 |

The API and database were executed locally. Consequently, the results include the influence of the host machine, container runtime, database configuration, and local networking.

## 4. System Under Test

The system consists of an Express-based Booking API connected to PostgreSQL through a connection pool.

The API supports:

- Health checks.
- Database health checks.
- Paginated booking retrieval.
- Individual booking retrieval.
- Booking creation.
- Full booking updates.
- Partial booking updates.
- Booking deletion.

The database contains 10,000 synthetic booking records.

The list endpoint returns a paginated response containing a count, limit, offset, and booking data.

## 5. Workload Model

### 5.1 Revised request distribution

The revised workload uses the following distribution:

| Operation | Percentage |
|---|---:|
| Paginated booking list | 80% |
| Individual booking retrieval | 10% |
| Booking creation and deletion | 10% |

The write operation performs the following sequence:

1. Generate a unique booking payload.
2. Submit a POST request.
3. Validate the creation response.
4. Extract the generated booking ID.
5. Delete the created booking.
6. Validate the deletion response.

This provides mixed read/write coverage without intentionally accumulating test-created records.

### 5.2 Workload profiles

| Test | Execution model | Duration |
|---|---|---|
| Smoke | 1 VU, continuous execution | 30 seconds |
| Baseline | 1 VU, 1-second think time | 1 minute |
| Load | Ramping arrival rate, target up to 60 iterations/sec | 5 minutes |
| Stress | Ramping arrival rate, target up to 200 iterations/sec | 4 minutes 30 seconds |
| Spike | Rapid ramp from 20 to 150 iterations/sec | 2 minutes 20 seconds |
| Endurance | 10 VUs, 1-second think time | 10 minutes |

The arrival-rate executor controls the rate at which iterations are started. It does not directly represent concurrent users.

The smoke profile has no think-time delay. It is therefore a rapid functional/performance smoke profile rather than a realistic simulation of human user behaviour.

## 6. Acceptance Criteria

The revised workload applies these thresholds:

| Metric | Threshold |
|---|---|
| HTTP request failure rate | Below 1% |
| HTTP request duration p95 | Below 100 ms |
| Functional check success rate | At least 99% |

These are project-specific acceptance criteria for the local environment.

They should not be presented as production SLAs without further business and operational requirements.

## 7. Test Results

### 7.1 Revised workload results

| Test | Requests | Requests/sec | p95 | HTTP failure rate | Checks |
|---|---:|---:|---:|---:|---:|
| Smoke | 11,918 | 397.25 | 3.06 ms | 0% | 100% |
| Baseline | 68 | 1.13 | 5.81 ms | 0% | 100% |
| Load | 12,007 | 40.02 | 5.37 ms | 0% | 100% |
| Stress | 30,366 | 112.46 | 4.54 ms | 0% | 100% |
| Spike | 13,089 | 93.49 | 4.57 ms | 0% | 100% |
| Endurance | 6,555 | 10.91 | 7.60 ms | 0% | 100% |

### 7.2 Detailed observations

**Smoke testing**

- 11,918 HTTP requests.
- Approximately 397.25 requests per second.
- p95 response time: 3.06 ms.
- Zero failed HTTP requests.
- 46,650 successful checks.

The high request rate is a consequence of continuous execution without think time and should not be treated as realistic user traffic.

**Baseline testing**

- 68 HTTP requests.
- Approximately 1.13 requests per second.
- p95 response time: 5.81 ms.
- Zero failed HTTP requests.
- 261 successful checks.

This provides the low-load reference point for the revised workload.

**Load testing**

- 12,007 HTTP requests.
- Approximately 40.02 requests per second.
- p95 response time: 5.37 ms.
- Zero failed HTTP requests.
- 46,971 successful checks.
- Maximum observed active VUs: 3.

The system handled the configured arrival-rate stages without observed HTTP failures.

**Stress testing**

- 30,366 HTTP requests.
- Approximately 112.46 requests per second.
- p95 response time: 4.54 ms.
- Zero failed HTTP requests.
- 118,654 successful checks.
- Maximum observed active VUs: 14.

The highest configured target was 200 iterations per second. The reported 112.46 requests per second is the average throughput across the entire test, not the achieved peak-stage rate.

**Spike testing**

- 13,089 HTTP requests.
- Approximately 93.49 requests per second.
- p95 response time: 4.57 ms.
- Zero failed HTTP requests.
- 51,185 successful checks.
- Maximum observed active VUs: 13.

The workload rapidly increased its arrival-rate target and later returned to the lower target.

The aggregate results show no HTTP failures during the test. They do not independently establish recovery time at every stage.

**Endurance testing**

- 6,555 HTTP requests.
- Approximately 10.91 requests per second.
- p95 response time: 7.60 ms.
- Zero failed HTTP requests.
- 25,649 successful checks.
- 10 VUs maintained for 10 minutes.

The test recorded the highest p95 latency among the six revised profiles, but this remained well below the configured 100 ms limit.

## 8. Performance Analysis

### 8.1 Response-time behaviour

The highest observed p95 latency was approximately 7.60 ms during endurance testing.

All six tests remained below the configured p95 threshold of 100 ms.

This indicates that the API maintained low observed response times under the tested workload profiles.

### 8.2 Throughput behaviour

The stress test recorded approximately 112.46 HTTP requests per second across its complete execution.

The spike test recorded approximately 93.49 HTTP requests per second across its complete execution.

These are aggregate rates, not peak-stage throughput measurements.

The arrival-rate target is measured in iterations per second. Since an iteration may perform one or more HTTP requests, iteration rate and request rate are not interchangeable.

### 8.3 Reliability

All six revised tests recorded a zero HTTP request failure rate.

All functional checks passed.

This indicates that the API continued returning responses that satisfied the defined test assertions during these executions.

### 8.4 Threshold evaluation

All configured thresholds passed.

The exported k6 summary uses Boolean threshold values where:

- `false` means the threshold was not violated.
- `true` means the threshold was violated.

This convention is important when interpreting the machine-readable JSON summaries.

The `http_req_failed` metric is also a Rate metric representing failed-request samples. Its `value` is the actual failure proportion. A value of zero means no failed HTTP requests were recorded.

### 8.5 Dropped iterations

The inspected summary JSON files do not contain a `dropped_iterations` metric.

This report therefore does not claim a verified zero dropped-iteration count. The absence of that metric in the exported summaries is recorded as an evidence limitation.

## 9. Historical Results

Earlier performance runs used a different workload model.

The original result files have been preserved under:

`results/archive/legacy-think-time/`

The previous workload results included:

| Test | Historical requests | Historical p95 |
|---|---:|---:|
| Baseline | 60 | 6.65 ms |
| Load | 7,592 | 10.05 ms |
| Stress | 29,092 | 11.10 ms |
| Spike | 10,850 | 10.99 ms |
| Endurance | 5,962 | 9.47 ms |

These results are retained to preserve the project's development history.

They should not be interpreted as a controlled before-and-after performance improvement because the workload distribution and execution model changed.

A valid comparative benchmark would require the same environment, dataset, workload, duration, and execution conditions.

## 10. Findings

### Positive findings

1. All six revised test profiles recorded zero failed HTTP requests.
2. All functional checks passed.
3. All p95 measurements remained below the configured 100 ms threshold.
4. The API supported the tested mixed read/write workload.
5. The revised scripts provide reusable workload logic.
6. Machine-readable JSON summaries were generated.
7. The project includes a CI smoke-testing workflow.

### Areas requiring further investigation

1. The system's actual saturation point has not been identified.
2. Peak-stage throughput was not independently extracted from the aggregate summaries.
3. Detailed CPU, memory, and PostgreSQL resource time-series evidence is insufficient to identify every possible bottleneck.
4. Recovery time after the spike has not been measured independently.
5. The workload remains predominantly read-oriented.
6. The local execution environment limits the generalizability of the findings.

## 11. Risks and Limitations

| Risk or limitation | Potential effect |
|---|---|
| Local test environment | Results may differ significantly in production |
| Docker/Colima resource limits | Container resource allocation may influence performance |
| Synthetic dataset | Does not represent every production data distribution |
| Read-dominant workload | May underrepresent write contention |
| Continuous smoke execution | Does not represent realistic user behaviour |
| Limited resource monitoring | Makes bottleneck attribution difficult |
| No confirmed breaking point | Maximum sustainable capacity remains unknown |
| Different historical workload | Prevents direct before/after performance claims |

## 12. Recommendations

### Application and database

- Monitor query execution plans.
- Review database indexes against actual query patterns.
- Monitor connection-pool saturation.
- Capture PostgreSQL connection and query statistics.
- Evaluate performance with larger datasets.

### Performance testing

- Add more realistic think-time distributions.
- Increase write workload coverage.
- Record peak-stage throughput.
- Capture dropped iterations explicitly.
- Run controlled capacity tests to identify the breaking point.
- Measure recovery time after spikes.
- Collect CPU, memory, and database metrics throughout each run.

### CI/CD

- Run the smoke test on pull requests and relevant branch updates.
- Preserve CI performance summaries as artifacts.
- Introduce performance regression comparisons over time.
- Keep performance thresholds aligned with documented acceptance criteria.

## 13. CI Integration

The repository includes a GitHub Actions performance smoke workflow.

The workflow is designed to:

1. Provision PostgreSQL.
2. Initialize the schema and seed data.
3. Build and start the API.
4. Wait for the database health endpoint.
5. Execute the k6 smoke test.
6. Upload the smoke summary as an artifact.

Artifact name:

`performance-smoke-results`

Retention:

30 days.

The revised smoke test has passed locally. A fresh CI execution after committing the revised scripts is required to verify the updated pipeline.

## 14. Overall Conclusion

The revised performance-testing programme evaluated the Booking API using six workload profiles.

The results showed:

- Zero failed HTTP requests.
- 100% successful functional checks.
- p95 response times below 100 ms across all six profiles.
- Successful execution of mixed read and write operations.
- Machine-readable performance evidence.

The findings indicate that the application performed well under the specific local test conditions.

However, the results do not establish production readiness, maximum capacity, or the absence of infrastructure bottlenecks.

Further testing with controlled resource monitoring, larger workloads, realistic user behaviour, and a dedicated environment would be required to make those conclusions.

The project demonstrates a structured performance-testing process, measurable acceptance criteria, reusable k6 workloads, result preservation, and CI integration.
