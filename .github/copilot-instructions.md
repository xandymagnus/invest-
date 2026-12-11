# General Instructions for All Agents

These instructions apply to every stage in this document.

## Project Overview

**Invest+** is a personal finance management application developed with:

- HTML5
- CSS3
- Vanilla JavaScript
- JavaScript ES Modules
- A lightweight MVC-inspired architecture

The application is expected to support:

- Income and expense registration.
- Transaction editing and deletion.
- Unique transaction identification.
- Categories.
- Accounts.
- Labels.
- Payment methods.
- Transaction descriptions and dates.
- Search and filtering.
- Monthly financial summaries.
- Local data persistence.
- Automated testing.

## Mandatory Development Rules

- Do not rebuild or rewrite the application.
- Do not introduce frameworks or libraries unless explicitly requested.
- Preserve the existing visual identity and functionality.
- Follow the current architecture and naming conventions.
- Do not create unnecessary files, folders, abstractions, or dependencies.
- Do not implement features belonging to future stages.
- Modify only the files necessary for the requested task.
- Preserve existing functionality.
- Keep business logic separate from DOM manipulation.
- Prefer small, focused modifications over large refactors.

## Workflow

### Before Implementation

1. Inspect the current Git branch and working tree.
2. Read the relevant source files.
3. Explain how the current implementation works.
4. Identify potential compatibility issues.
5. Present an implementation plan before modifying files.

### After Implementation

1. Explain which files were modified and why.
2. Explain the important implementation decisions.
3. Run relevant tests.
4. Report any remaining limitations.
5. Update documentation when the data model, architecture, or available functionality changes.
6. Do not commit, push, merge, or switch branches unless explicitly requested.
