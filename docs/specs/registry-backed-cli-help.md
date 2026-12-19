---
title: "Specification: Registry-backed CLI help"
layer: 2
last_updated: "2026-12-19"
owner: engineering
---

# Specification: Registry-backed CLI help

## Problem statement

MIA dispatches skills through an explicit registry, but maintainers still need to add
the same name to a separate CLI help list. An executable skill can be missing from
the help a new engineer uses to discover it. The existing tests detect that drift;
they do not eliminate the second list that causes it.

## What the history shows

- `4bb1a6c` moved the runtime toward one explicit, verifiable architecture.
- `229b9e0` made help use the registry's description, but still selected names
  from handwritten core, learning, and tooling lists.
- The historical factory experiment `0e2d569` edited both the registry and help
  to add its command. It is evidence of the maintenance burden, not a dependency
  or a feature being reintroduced.
- `4299784` removed legacy configuration after the daemon had been retired. Keep
  the single-process CLI and local stores; a rewrite would reopen settled decisions.

## Solution

Declare a skill's help group in its existing registration. Top-level help queries
the same registry used for dispatch: no new registry, generated command index, or
runtime discovery. Preserve the existing help headings, entries, and version text.

1. As a new user, I want to discover each runnable skill in top-level help.
2. As a maintainer, I want to declare a skill in one place and have help reflect it.
3. As a reviewer, I want an executable check that fails if a registration is invisible.
4. As a skill author, I want help grouping separate from the capability contract,
   so a display change cannot affect admission, execution, or generated skill docs.

## Implementation and testing decisions

The registry owns group and display order. Its presentation query returns skill
definitions filtered by group; formatting continues to read descriptions from
the manifest. Built-in help/version are still CLI-owned. The help group is local
registry metadata, not part of the manifest or generated host skill contract.

The principal seam is top-level help: exercise it with an additional registration
and check that it appears once in its correct section without a CLI change.
Keep the existing coverage for real skills and package version. Compare the
compiled CLI's help and version entry points and run the repository checks.
Unknown-command output still lists all registered names; its enumeration now
follows help's registration order rather than its previous incidental order.

## Out of scope

Per-skill help handling, command argument changes, automatic discovery, Work
lifecycle, execution/approval, verification gates, storage, and orphan branch
cleanup. Don't change existing issues or merge this independently of review.

## Tickets

- [01: Discover registered skills from top-level help](registry-help-tickets/01-registry-help.md)
- [02: Explain the single registration path](registry-help-tickets/02-document-registration.md)
