---
title: "Saved today, readable tomorrow?"
nav: "Flushes and atomic replacement"
order: 62
---

A student has one submission left and closes the editor on seeing “Saved.” **How long and against which failures the acknowledgment promises recovery determines how far the server must proceed before replying.** We consider sudden power loss on one Linux host replacing an existing stable file on a local file system supporting file and directory synchronization.

## Verify file contents and directory names separately

Written data may remain in the kernel page cache. Another process reading the right bytes there proves nothing about survival across restart. For replacement within one directory, distinguish each operation's purpose.

|Step|New evidence after success|Still open|
|---|---|---|
|1 Write the full temporary file|New content accepted|Is the data stable?|
|2 Call `fsync` on the temporary file|Content and required file metadata synchronized|Official name still points to old version|
|3 Call `rename` over the official name|New opens by name see new version|Is the directory change stable?|
|4 Call `fsync` on the parent directory|Directory change synchronized|Check business conditions for acknowledgment|

By default step four skips directory synchronization. The file is readable but evidence of a persistent directory change is missing. Enable directory sync and move the crash back to step 3. Rename visibility and post-restart durability answer separate questions. Directory sync alone also fails to establish complete new data in this experiment.

[[run:durability]]

:::note dropdown Why the experiment shows guarantees instead of predicting actual losses

Background writeback may happen to finish even without explicit sync. A protocol cannot rely on that luck. We assume a stable original directory and file, an exclusive temporary file, no concurrent publication, successful operations and a device honoring flushes. Cross-file-system moves, network file systems and object stores have different semantics. Processes holding old files may [keep seeing old content](paths.md).

Handle remaining bytes after partial writes. Preserve synchronization errors and withhold success. For errors after rename, verify the actual version before restoring. Blind replacement might erase a newer submission.
:::

## Treat the acknowledgment as a promise to the user

Agents can prepare versioned change lists and simulated failures. People decide when to switch, which version to restore and when success may be announced. Interrupt each stage on a disposable test volume, remount and compare contents against externally recorded acknowledged versions. Pause acknowledgments on mismatch and preserve both copies and request IDs. Test backup recovery from complete host loss separately.

[Linux fsync](https://man7.org/linux/man-pages/man2/fsync.2.html) · [Linux rename](https://man7.org/linux/man-pages/man2/rename.2.html) · [File system journal replay](files.md)
