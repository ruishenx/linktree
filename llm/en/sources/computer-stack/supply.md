---
title: "Why did changing one dependency affect two apps?"
nav: "Dependencies and builds"
order: 141
---

Teacher and student apps share a reporting library that depends on a date formatter. The project homepage lists the same libraries, yet yesterday's dates used hyphens and today's use slashes. Start by asking **which versions each build actually installed**.

## Three records of a dependency tree

- The manifest lists direct dependencies and allowed version ranges. Here the formatter accepts `>=1.0.0 <2.0.0`.
- Resolution selects a concrete version for every dependency. Available versions, platform and an existing lockfile may affect the choice.
- Builds also read toolchains, configuration, environment variables and inputs. With identical dependencies, embedding local build time can still produce different outputs.

Disable resolution locking and introduce a new repository version. Both apps change. Then pin versions and enable embedding the build time. Determine whether differences come from dependencies or time.

[[run:supply]]

:::note dropdown Why rebuild in clean directories?

Record source files, dependency lock, runtime version and configuration. Build in two fresh directories. Compare file sets first, then each file byte for byte. If absolute paths, timestamps or random IDs differ, stabilize each and rebuild. For intentionally nondeterministic outputs, define acceptable differences before inspection to avoid dismissing whole file categories after the fact.

In this book's npm project, `npm ci` installs according to the existing lockfile and stops if it disagrees with the manifest. It clears the existing dependency directory, so use a separate working copy. Installation and build may both run scripts. Handle unfamiliar dependencies in a restricted environment. A pinned version still needs evaluation against your requirements.
:::

## Where is the leverage?

Agents can summarize dependency changes, affected modules, build differences and test results. Owners decide whether to add a package, who maintains it and what resources the builder may access. Before importing a large package to format one date, compare built-in language features. Removing one global dependency could spare dozens of downstream upgrades.

Semantic versioning communicates maintainers' compatibility intentions. Even a display convention outside the library's guarantees may have become an implicit input format for your importer. Run [contract checks](app.md) with old and new files before approving [release](release.md).

[npm ci documentation](https://docs.npmjs.com/cli/v11/commands/npm-ci/) · [Semantic versioning](https://semver.org/) · [Google on reproducible builds](https://sre.google/sre-book/release-engineering/)
