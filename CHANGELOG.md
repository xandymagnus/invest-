# Changelog

All notable changes to this project will be documented in this file.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- Replaced the transaction list with a table-based layout.
- Modernized the application interface and improved its visual presentation.
- Reworked the main page into a responsive dashboard inspired by the visual reference.
- Standardized the dashboard interface copy in English.
- Added a transaction dialog for editing the amount and recalculating the balance.
- Refactored transaction rendering to create individual table rows (`tr`) within the table body (`tbody`), allowing each transaction to be independently accessed and manipulated.
- Centralized reusable CSS properties in `variables.css`.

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