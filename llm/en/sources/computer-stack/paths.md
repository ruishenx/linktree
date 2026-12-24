---
title: "Why do readers see old data after replacing a file by name?"
nav: "Paths and open files"
order: 61
---

Every minute a school service reads “Grades.” A teacher installs a corrected version, yet refreshing the browser still shows old data. Find out whether the service **reopens the file by name** each time or keeps an earlier handle.

## Distinguish a name, an object and an open instance

For regular Linux files a directory stores names and associates each with an inode number identifying an object within the file system. Two directory entries may refer to one object through hard links. Both names are peers. Editing contents through one makes the change visible through the other.

On `open` the kernel resolves the path, checks access and creates an open file description storing position and status flags. The returned file descriptor is the process's integer reference to that description. Later `read` calls usually need no fresh path lookup. The diagram represents references by object number, omits offsets and caches, and assumes rewinding before each read.

## Change one condition at a time

Keep the extra hard link. Both Grades and Archive initially reference 7. The reader holds descriptor 3 for object 7.

|Action|Existing reader|Fresh Grades open|Archive|
|---|---|---|---|
|Replace Grades with object 8|Old|New|Old|
|Original reader reopens after replacement|New|New|Old|
|Rewrite 7 in place without replacement|New|New|New|

[[run:paths]]

Hard links give one object additional names. Preserving historical contents requires blocking in-place edits through every path or saving a separate protected copy. Disable the extra link and repeat replacement. Even with no directory entry, object 7 remains readable through the existing open reference.

:::note dropdown Identical paths can start in different places

Relative paths depend on the current working directory. Symbolic links store a path to resolve and behave differently from hard links. The same string may reach different objects under different working directories or mount views. Record device ID, inode number, open time and file version together. Numbers may be reused after reclamation.
:::

Predict two cleanup actions. Deleting only Archive removes that entry while leaving the other name usable. Removing both names can still leave data blocks occupied while the reader holds an open descriptor. Reclamation becomes possible when the last open reference is released.

## Readers in a release protocol

Ask the agent to identify components that hold files open and those that reopen per request. People decide whether existing readers may finish and when all must switch versions. On a test copy keep an old reader, start a new one and verify the archive too. Pause on unexpected differences. Reopen or restore the version pointer as agreed, preserving historical objects.

[Linux open](https://man7.org/linux/man-pages/man2/open.2.html) · [rename](https://man7.org/linux/man-pages/man2/rename.2.html) · [unlink](https://man7.org/linux/man-pages/man2/unlink.2.html) · [Versions after power loss](durability.md)
