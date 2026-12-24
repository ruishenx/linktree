---
title: "Which grade records may a student, teacher and assistant each see?"
nav: "Identity, authorization and visibility"
order: 122
---

Student A wants a personal grade. A teacher needs scores and comments for their class. A statistics assistant needs only the class average. One gradebook should yield three different responses. The experiment uses fictional names, grades and classes without connecting to real accounts.

## Answer three questions separately

**Authentication** establishes who is using the system. We assume verified identities and skip sign-in. **Authorization** specifies which operations an identity can perform on which resources. Viewing, editing and exporting are distinct. **Data minimization** asks how little information will suffice for this particular task.

|Identity|Permitted rows|Allowed output|
|---|---|---|
|Student A|Own published row|Name and score|
|Class 1 teacher|All rows in that class|Names, scores and internal comments|
|Statistics assistant|Published records in class 1|Average for at least two records, without individual details|
|Unverified|None|None|

## Make two selections before sending

First filter rows by identity, class and publication status. Then select columns or perform permitted aggregation. By default A is published, B is pending publication and C belongs to class 2. The teacher can read B's comment before publication. The assistant has too few eligible samples for an average. Publish B and try again to get $(80+90)/2=85$. Return to student A. B's publication status should leave A's view unchanged.

[[run:access]]

:::note dropdown Limits of aggregate output

A minimum of two is purely illustrative. With a two-person average and one's own grade, the other score is easy to derive. Assess real disclosure risk against group size, repeated queries and available outside knowledge. No fixed group size works everywhere.

Database row-level policies can limit visible records. Column selection, exports and caches still need coordinated rules. Sending a whole table to the front end and hiding one column delivers more than the page shows. Check inputs, attachments and logs passed to models when agents prepare reports too.
:::

## Keep authorization with people

An owner independently writes an identity × operation × object matrix, denying combinations without clear justification. An agent can generate fictional examples and regressions from that matrix. Existing behavior alone cannot determine rightful access. Inspect returned data directly to ensure unauthorized rows and columns never leave the service. If scope is excessive, suspend sharing or exports and review delivery history before resuming.

See [OWASP authorization principles](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Use the [application contract](app.md) to distinguish denial from missing data.
