# Performance Test Strategy

## 1. Project Information

- **Project:** QA-04 — Performance Testing and Analysis
- **System under test:** Local Booking API
- **API technology:** Node.js, Express and TypeScript
- **Database:** PostgreSQL 16
- **Load testing tool:** Grafana k6
- **Test environment:** Local macOS machine using Docker/Colima

## 2. Objectives

The objectives of this exercise are to:

1. Establish baseline API performance.
2. Evaluate API behaviour under expected concurrent workloads.
3. Identify performance degradation under increasing load.
4. Evaluate behaviour following sudden traffic increases.
5. Observe application and database behaviour during sustained load.
6. Identify potential bottlenecks and recommend improvements.

## 3. Test Scope

### In scope

- GET /health
- GET /health/db
- GET /bookings
- GET /bookings/:id
- PostgreSQL query performance
- Application response times
- HTTP failure rates
- Throughput and concurrency
- Application and database resource utilisation

### Out of scope

- Public production systems.
- Internet-scale distributed load testing.
- Real customer data.
- Security penetration testing.
- Multi-region infrastructure testing.

All performance tests target the locally controlled environment.

## 4. Test Environment

| Component | Configuration |
|---|---|
| Operating system | macOS Sequoia 15.8.3 |
| Architecture | Intel x86_64 |
| API | Express / TypeScript |
| API port | 3000 |
| Database | PostgreSQL 16 |
| Database host port | 5433 |
| Database records | 10,000 synthetic bookings |
| Connection pool | Maximum 10 connections |
| Load generator | Grafana k6 2.4.0 |
| Container runtime | Docker through Colima |

## 5. Workload Model

The workload represents a read-heavy booking application.

| Operation | Workload proportion |
|---|---:|
| Retrieve paginated bookings | 80% |
| Retrieve an individual booking | 20% |

Read operations are prioritised to establish repeatable measurements without continuously modifying the dataset.

Write operations are outside the scope of the current performance exercise.

The smoke test uses a simplified 50% booking-list / 50% booking-detail workload. The baseline, load, stress, spike and endurance tests use the defined 80% / 20% workload model.

## 6. Performance Test Types

### Smoke Test

- 1 virtual user.
- 30 seconds.
- Simplified 50% booking-list / 50% booking-detail workload.
- Confirm that the test script and system operate correctly.

### Baseline Test

- 1 virtual user.
- 1 minute.
- 80% booking-list / 20% booking-detail workload.
- Establish initial response-time and throughput measurements.

### Load Test

- Ramp from 0 to 10 virtual users over 30 seconds.
- Hold 10 VUs for 1 minute.
- Ramp to 25 VUs over 30 seconds.
- Hold 25 VUs for 1 minute.
- Ramp to 50 VUs over 30 seconds.
- Hold 50 VUs for 1 minute.
- Ramp down to 0 over 30 seconds.
- Total duration: approximately 5 minutes.

### Stress Test

- Ramp from 0 to 75 VUs over 30 seconds.
- Hold 75 VUs for 1 minute.
- Ramp to 100 VUs over 30 seconds.
- Hold 100 VUs for 1 minute.
- Ramp to 150 VUs over 30 seconds.
- Hold 150 VUs for 1 minute.
- Ramp down to 0 over 30 seconds.
- Observe response times, throughput and failure behaviour.

### Spike Test

- Start with 5 virtual users for 30 seconds.
- Ramp rapidly to 150 VUs over 10 seconds.
- Hold 150 VUs for 1 minute.
- Ramp down to 5 VUs over 10 seconds.
- Hold 5 VUs for 30 seconds.
- Total duration: approximately 2 minutes 20 seconds.
- Observe response times, errors and post-spike behaviour.

### Endurance Test

- 10 virtual users.
- 10 minutes.
- 80% booking-list / 20% booking-detail workload.
- Observe performance and resource behaviour over an extended period.

These are abbreviated portfolio test profiles, not production capacity guarantees.

## 7. Performance Metrics

The following metrics will be collected:

- Average response time.
- Median response time (p50).
- 90th percentile response time (p90).
- 95th percentile response time (p95).
- 99th percentile response time (p99).
- Requests per second.
- Failed request rate.
- Check success rate.
- CPU utilisation.
- Memory utilisation.
- Database connection behaviour.

## 8. Initial Acceptance Criteria

The following are provisional project-level targets, not established production SLAs.

| Metric | Initial target |
|---|---|
| p95 response time | Below 500 ms |
| p99 response time | Below 1,000 ms |
| HTTP failure rate | Below 1% |
| Check success rate | At least 99% |

The k6 scripts enforce the following automated thresholds:

- HTTP failure rate below 1%.
- p95 response time below 500 ms.

The p99 response-time and check-success targets are additional evaluation criteria. They are reviewed using the collected test results but are not independently enforced as k6 thresholds in the current scripts.

Stress testing may intentionally exceed these limits to investigate system behaviour and capacity boundaries.

## 9. Test Execution Principles

1. Verify system health before each test.
2. Record the test configuration and workload.
3. Avoid overlapping performance tests.
4. Monitor both API and database resources.
5. Preserve test outputs for analysis.
6. Repeat important tests where necessary.
7. Distinguish measured facts from suspected bottlenecks.
8. Document environmental limitations.
9. Interpret results within the context of the available hardware and test environment.

## 10. Risks and Limitations

- Local hardware may limit achievable throughput.
- The API and load generator share the same machine.
- Container resource allocation may influence results.
- Database caching may affect repeated measurements.
- Point-in-time resource snapshots do not establish peak resource utilisation or sustained resource behaviour.
- Aggregate test summaries alone cannot conclusively establish recovery following a traffic spike.
- A local test environment does not represent production infrastructure.
- Results are specific to the recorded test configuration.

## 11. Deliverables

- Performance test strategy.
- k6 test scripts.
- Smoke and baseline results.
- Load, stress, spike and endurance results.
- Performance analysis.
- Resource utilisation observations.
- Bottleneck investigation and evidence-based findings.
- Engineering recommendations.
- CI performance smoke test.
- Final performance test report.