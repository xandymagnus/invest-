# Changelog

All notable changes to this project will be documented in this file.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Created shared currency and validation utility modules.
- Added an API service module placeholder for future HTTP integration.
- Added a storage service module placeholder for future browser persistence.
- Added feature-oriented directories for accounts, categories, labels, reports, and search.
- Added application initializer and router placeholders.
- Added a transaction editing dialog with amount validation and balance recalculation.

### Changed
- Replaced the transaction list with a table-based layout.
- Modernized the application interface and improved its visual presentation.
- Reworked the main page into a responsive dashboard inspired by the visual reference.
- Standardized the dashboard interface copy in English.
- Refactored transaction rendering to create individual table rows (`tr`) within the table body (`tbody`), allowing each transaction to be independently accessed and manipulated.
- Centralized reusable CSS properties in `variables.css`.
- Updated stylesheet paths to point to `frontend/src/shared/styles/`.

### Documentation
- Updated README and technical documentation to match the current frontend structure.
- Documented the current in-memory-only data model and absence of an active backend.

## [0.1.0] - Unreleased

### Added
- Initial application structure.
- Income and expense registration.
- Transaction value validation.
- Transaction date display.
- Balance calculation.
- JavaScript ES Modules organization.
- MVC-inspired application architecture.
- Initial project documentation.