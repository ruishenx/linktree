---
title: "How can an earlier response overwrite the page after switching students?"
nav: "UI state and timing"
order: 121
---

A teacher selects A, then B, then A again. The final name is A and the score belongs to A too. But the first request saw 80 before correction. The latest should display 85. **Two selections of the same student can represent different intentions.**

## Earlier requests may finish later

On a click the program updates the selected student, starts an asynchronous read and gives control back to the browser. More clicks can arrive while it waits. The result callback gets a turn once data is ready. Even if only one callback runs at a time, their order can affect the final display.

|Request generation|Sent|Received|Score snapshot|
|---|---|---|---|
|1 A|0 ms|100 ms|80|
|2 B|10 ms|50 ms|92|
|3 A|20 ms|40 ms|85|

Step through the default timing. At 40 ms the page correctly shows 85. B's result arrives at 50 ms. Accepting every arrival puts 92 on A's page temporarily. At 100 ms the earlier A overwrites it with 80. Comparing names alone prevents B's overwrite but accepts stale A. Checking the generation rejects both callbacks.

Set A's first duration to 30 ms and B's to 20 ms. Both stale replies arrive at 30 ms and the example processes them by generation. Accept all responses. The final value is correctly 85, yet two stale updates occurred. Real browsers may coalesce paints, so readers may see fewer changes than the number of state updates.

[[run:ui]]

:::note dropdown Canceling requests and rejecting stale results

```js
let generation = 0;
async function selectStudent(id) {
  const mine = ++generation;
  showLoading(id);
  try {
    const result = await loadStudent(id);
    if (mine === generation) showScore(id, result);
  } catch (err) {
    if (mine === generation) showError(id, err);
  }
}
```

Assign each selection a generation number. Check it on success, failure and clearing loading indicators. Invalidate old generations on changing class, leaving the page and signing out. Maintain separate generations for independently updating panels.

Canceling obsolete reads can save work but cannot guarantee reversal of an earlier server write. Generations ensure the latest selection wins. If that request itself reaches a lagging replica, also check the [data version](distributed.md).
:::

## Verify intermediate frames

Agents can control a simulated clock and enumerate response orders, failures and repeated selections of one object. People choose between loading placeholders and clearly labeled old data. Inspect name, score and save button after every callback as well as the final screenshot. On mismatched students and scores, disable saving, clear untrusted forms and reload.

See [React asynchronous data fetching](https://react.dev/reference/react/useEffect#fetching-data-with-effects) and [MDN on aborting operations](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort). Return to [API contracts](app.md).
