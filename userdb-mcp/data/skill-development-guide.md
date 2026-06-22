# UserDB — skill development reference

This document is the canonical reference for **role- and competency-aligned learning** when working with UserDB employee profiles (designation, competency, business unit).

## How to use it with UserDB tools

1. Load the person with **`userdb_get_user`** (`newerID` or `username`) or find candidates with **`userdb_search_users`** / **`userdb_list_users`**.
2. Read this guide alongside their **designation**, **competency**, and **businessUnit** fields.
3. Propose **concrete skills**, **learning formats** (courses, docs, small projects), and **success checks**—not generic advice.

## Designation → focus areas

| Typical seniority (from title) | Emphasis |
|--------------------------------|----------|
| Associate / Engineer           | Core stack depth, testing, code review, fundamentals of system design |
| Lead                           | Ownership, mentoring, cross-team communication, reliability, performance |
| Architect                      | Trade-offs, standards, integration patterns, security and scalability framing |

Map the employee’s **exact** designation string to the closest row above; if the title is ambiguous, infer from competency and tenure signals in the profile (when present).

## Competency → technology depth

- **JS** (and adjacent full-stack): modern ECMAScript, async patterns, TypeScript where applicable, package and build tooling, browser or Node runtime basics, and one testing approach (unit or contract).
- **Other competencies** in UserDB: anchor suggestions on the stated competency label; add **one** adjacent skill (e.g. observability, API design) that supports their business unit.

## Business unit context

Use **businessUnit** to tune examples (domains, regulations, client-facing vs internal). Prefer **short, actionable** items over long reading lists.

## Output shape (for prompts)

When suggesting a learning plan, structure answers as:

1. **Profile recap** — role, competency, unit (from tools; no invented fields).
2. **3–6 focus skills** — each tied to designation or unit.
3. **Next steps** — time-boxed (e.g. 2-week, 1-quarter) with measurable outcomes.

Do not treat this file as a source of employee data; **always** confirm facts with **`userdb_*`** tools.
