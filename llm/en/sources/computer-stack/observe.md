---
title: "Why can students miss grades while every server indicator is green?"
nav: "Monitoring and budgets"
order: 142
---

All hundred queries return successful status codes. Three retrieve last term's record and several take two seconds. The HTTP server completed every request. From a student's perspective, a wrong term or missed deadline still means failure.

## Define a good request first

An eligible event here requires a successful response, a current-term record and latency at most 500 ms. Fix the observation window at these 100 requests. Divide good events by total requests. A hypothetical 99% objective permits just one failure.

Set five slow requests. Sort fastest to slowest. The 95th is still fast. Add a sixth slow request and the 95th becomes slow even though the mean changes little. Slow requests and stale records both start at the end and overlap. **Count each failed request only once.**

[[run:observe]]

:::note dropdown Compute percentiles and error budgets by hand

For $N=100$ estimates by nearest rank, the 95th percentile is sorted position $\lceil 0.95 N\rceil$, counting from one. With 95 requests at 80 ms and five at 2000 ms, the mean is 176 ms, the 95th percentile 80 ms and the maximum 2000 ms. Statistical tools using interpolation can yield different values.

All three wrong-term records fall within the five slow requests, giving just five failures and 95% success. That exceeds the one-failure budget by four. Real services must choose observation windows and account for traffic distribution and bursts. Averaging hourly percentages generally differs from the daily rate computed across requests.
:::

## Ask an agent to help diagnose

Report actual impact before narrowing the cause. Associate user outcomes with app versions, cache hits, database versions read and request duration. Agents can group failures by version, identify the earliest anomalies and collect reproduction conditions. Require denominators, windows and a replayable sample. Two rising curves alone cannot establish that a release caused the problem. Exam results may have triggered peak load at the same time.

Owners define unacceptable events. Successful requests cannot offset even one disclosure of a student's grade to someone else. First [restrict visibility](access.md), then verify impact and recovery.

[Google SRE on monitoring](https://sre.google/sre-book/monitoring-distributed-systems/) · [Implementing service level objectives](https://sre.google/workbook/implementing-slos/) · [Staged releases](release.md)
