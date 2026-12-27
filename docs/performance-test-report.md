# QA-04 — Performance Testing and Analysis Report

## 1. Executive Summary

This project evaluated the performance of a locally hosted Booking API built with Node.js, Express, TypeScript and PostgreSQL 16.

Grafana k6 was used to execute smoke, baseline, load, stress, spike and endurance tests against a dataset containing 10,000 synthetic booking records.

Across the six test profiles:

- All recorded checks passed (100%).
- No failed HTTP requests were recorded.
- All automated k6 thresholds passed.
- The highest tested concurrency was 150 virtual users.
- The highest observed throughput was approximately 96.78 requests per second.
- The highest p95 response time was 11.10 ms.

The results indicate that the API performed consistently under the tested local conditions. However, the tests did not establish the system's breaking point or prove production capacity.

## 2. System Under Test

The system consisted of:

- Node.js and Express API.
- TypeScript application code.
- PostgreSQL 16 database.
- Docker container managed through Colima.
- Grafana k6 load generator.

### Architecture

```text
                 k6 Load Generator
                        |
                        | HTTP Requests
                        v
                Booking API
             Node.js / Express
                 Port 3000
                        |
                        | SQL Queries
                        v
                 PostgreSQL 16
                 Docker / Colima
                 Host Port 5433
                        |
                        v
                10,000 Bookings
```

### Test Environment

| Component | Configuration |
|---|---|
| Operating system | macOS Sequoia 15.8.3 |
| Hardware architecture | Intel x86_64 |
| System memory | 16 GB |
| API runtime | Node.js |
| API framework | Express |
| Language | TypeScript |
| Database | PostgreSQL 16 |
| Database records | 10,000 synthetic bookings |
| Database connection pool | Maximum 10 |
| Load testing tool | Grafana k6 2.4.0 |
| Container runtime | Docker / Colima |

## 3. Workload Model

The primary workload was read-heavy:

| Operation | Distribution |
|---|---:|
| Retrieve paginated bookings | 80% |
| Retrieve individual booking | 20% |

The smoke test used a simplified 50/50 distribution.

Each primary workload iteration performed one HTTP request followed by a one-second sleep.

Write operations were excluded from the performance workload.

## 4. Test Execution Summary

Six test profiles were executed.

| Test | Peak VUs | Requests | p95 | Failed requests |
|---|---:|---:|---:|---:|
| Smoke | 1 | 60 | 7.56 ms | 0% |
| Baseline | 1 | 60 | 6.65 ms | 0% |
| Load | 50 | 7,592 | 10.05 ms | 0% |
| Stress | 150 | 29,092 | 11.10 ms | 0% |
| Spike | 150 | 10,850 | 10.99 ms | 0% |
| Endurance | 10 | 5,962 | 9.47 ms | 0% |

All six executions recorded a 100% check success rate.

### 4.1 Smoke Test

**Configuration**
- 1 virtual user.
- 30 seconds.
- 50% booking-list and 50% booking-detail requests.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 60 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 4.67 ms |
| Median response time | 4.24 ms |
| p90 | 5.92 ms |
| p95 | 7.56 ms |
| Maximum response time | 22.40 ms |

**Assessment**

The smoke test confirmed that the API endpoints and k6 test script operated successfully under minimal concurrency.

### 4.2 Baseline Test

**Configuration**
- 1 virtual user.
- 1 minute.
- 80/20 read workload.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 60 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 5.44 ms |
| Median response time | 4.61 ms |
| p90 | 5.70 ms |
| p95 | 6.65 ms |
| Maximum response time | 42.67 ms |
| Throughput | 0.992 requests/sec |

**Assessment**

The baseline established the initial response-time behaviour under minimal concurrency.

### 4.3 Load Test

**Configuration**
- Maximum 50 virtual users.
- Gradual concurrency increase.
- Approximately 5 minutes.
- 80/20 read workload.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 7,592 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 6.27 ms |
| Median response time | 5.97 ms |
| p90 | 9.01 ms |
| p95 | 10.05 ms |
| Maximum response time | 87.18 ms |
| Throughput | 25.30 requests/sec |

**Assessment**

The API handled the tested load of up to 50 virtual users without recorded HTTP failures. The p95 response time remained well below the provisional 500 ms target.

### 4.4 Stress Test

**Configuration**
- Maximum 150 virtual users.
- Stages at 75, 100 and 150 VUs.
- Approximately 5 minutes.
- 80/20 read workload.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 29,092 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 6.20 ms |
| Median response time | 5.09 ms |
| p90 | 8.92 ms |
| p95 | 11.10 ms |
| Maximum response time | 140.06 ms |
| Throughput | 96.784 requests/sec |

**Assessment**

The system handled the highest tested concurrency of 150 virtual users without recorded HTTP failures.

No saturation point or breaking point was identified within the tested range. This does not establish the maximum capacity of the system.

### 4.5 Spike Test

**Configuration**
- Initial 5 virtual users.
- Rapid increase to 150 VUs.
- One-minute hold at peak concurrency.
- Rapid reduction back to 5 VUs.
- Approximately 2 minutes 20 seconds.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 10,850 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 5.94 ms |
| Median response time | 5.13 ms |
| p90 | 8.95 ms |
| p95 | 10.99 ms |
| Maximum response time | 98.19 ms |
| Throughput | 76.957 requests/sec |

**Assessment**

No HTTP failures were recorded during the aggregate spike execution.

However, the aggregate summary does not provide sufficient time-series evidence to prove how quickly the system recovered after the traffic increase.

### 4.6 Endurance Test

**Configuration**
- 10 virtual users.
- 10 minutes.
- 80/20 read workload.

**Results**

| Metric | Result |
|---|---:|
| Total requests | 5,962 |
| Checks passed | 100% |
| Failed requests | 0% |
| Average response time | 6.19 ms |
| Median response time | 5.80 ms |
| p90 | 8.53 ms |
| p95 | 9.47 ms |
| Maximum response time | 89.36 ms |
| Throughput | 9.925 requests/sec |

**Assessment**

The API completed the ten-minute endurance test without recorded HTTP failures.

However, the aggregate results alone cannot establish whether memory usage remained stable throughout the test or whether gradual resource growth occurred.

## 5. Performance Threshold Evaluation

The provisional project-level acceptance criteria were:

| Metric | Target | Observed outcome | Assessment |
|---|---|---|---|
| p95 response time | Below 500 ms | Highest observed: 11.10 ms | Passed |
| p99 response time | Below 1,000 ms | Not included in recorded summary figures | Not independently verified |
| HTTP failure rate | Below 1% | 0% across all tests | Passed |
| Check success rate | At least 99% | 100% across all tests | Passed |

The automated k6 scripts enforced:
- p95 response time below 500 ms.
- HTTP failure rate below 1%.

The p99 target was not independently enforced or verified in this report.

## 6. Resource Utilisation Observations

A point-in-time resource snapshot was collected after the endurance test.

### PostgreSQL Container

| Metric | Observed value |
|---|---:|
| CPU utilisation | 0.00% |
| Memory usage | 37.86 MiB |
| Memory limit | 1.92 GiB |
| Memory utilisation | 1.93% |
| Processes | 6 |

### API Process

| Metric | Observed value |
|---|---:|
| CPU utilisation | 0.0% |
| Memory utilisation | 0.5% |
| Resident memory (RSS) | 83,740 KiB |

### Database Activity

A database activity snapshot showed one active session at the time of inspection. This was a point-in-time observation and does not establish sustained database activity or connection pool saturation.

### Interpretation

The observed resource usage was low at the time of inspection.

These measurements were collected after the endurance test, not continuously during execution. They therefore cannot establish peak resource consumption, resource trends, memory leaks or database bottlenecks.

## 7. Findings

### Finding 1 — Consistent response times within the tested range

The highest observed p95 response time was 11.10 ms at 150 virtual users.

This remained substantially below the provisional 500 ms target.

### Finding 2 — No HTTP failures recorded

All six test profiles recorded a 0% HTTP failure rate and 100% check success.

### Finding 3 — No saturation point identified

The stress test reached 150 virtual users without recorded HTTP failures.

The actual maximum sustainable capacity remains unknown because the test did not continue beyond this concurrency level or establish a breaking point.

### Finding 4 — Resource evidence is insufficient for bottleneck identification

Post-test snapshots showed low CPU and memory usage. However, continuous resource monitoring was not performed.

There is insufficient evidence to identify CPU, memory, database connections or query execution as the limiting factor.

### Finding 5 — Recovery and endurance trends require time-series evidence

Aggregate spike and endurance summaries cannot independently demonstrate recovery time or long-term resource stability.

## 8. Engineering Recommendations

1. **Introduce continuous monitoring:** Capture API CPU, memory, PostgreSQL activity and connection pool utilisation throughout test execution.

2. **Collect time-series performance data:** Use k6 time-series output to investigate response-time changes during spike and endurance tests.

3. **Investigate database query efficiency:** Use PostgreSQL `EXPLAIN ANALYZE` to inspect query plans and identify potential indexing or query optimisation opportunities.

4. **Expand stress testing carefully:** In a suitably provisioned environment, increase concurrency beyond 150 VUs to investigate the system's actual capacity boundary.

5. **Evaluate write workloads:** Introduce separate performance tests for booking creation, updates and deletion.

6. **Test larger datasets:** Compare performance with substantially larger synthetic datasets to investigate scaling behaviour.

7. **Establish production-relevant SLAs:** Define realistic latency, throughput and availability targets based on expected traffic and business requirements.

8. **Integrate performance smoke testing into CI:** Run a lightweight performance check to detect major regressions during future changes.

## 9. Risks and Limitations

The following limitations apply to the results:

- The API and load generator shared the same local machine.
- Docker/Colima operated with approximately 1.92 GiB of available container memory.
- The workload used synthetic booking records.
- The workload focused on read operations.
- The test environment did not represent a production deployment.
- Database caching may have influenced repeated query performance.
- Resource monitoring was limited to point-in-time snapshots.
- The tests did not identify the actual breaking point.
- The tests did not establish production-scale capacity or availability.

The findings should therefore be interpreted as controlled local performance observations, not production performance guarantees.

## 10. Conclusion

The Booking API demonstrated consistent performance across smoke, baseline, load, stress, spike and endurance testing under the recorded local environment.

All six executions recorded 100% check success and zero failed HTTP requests. The highest tested concurrency was 150 virtual users, with a maximum observed p95 response time of 11.10 ms.

The results provide evidence that the application performed well within the tested workload and environment.

Further investigation using continuous resource monitoring, time-series analysis, larger datasets and higher concurrency is required before making stronger claims about capacity, bottlenecks or production readiness.

**Overall conclusion:** The project successfully established a repeatable local performance-testing exercise and produced measurable evidence for evaluating API behaviour under different workload profiles.