# Roadmap and Release Notes

[Back to main README](../README.md)

## v1.3 status

v1.3 is complete and closed.

Major outcomes from v1.3:

- demo auth and protected API routes
- recurring reminder support
- lesson-to-worksheet automation
- worksheet export support
- Resource Vault module
- SQLite migration from file-backed JSON persistence
- API regression tests for core flows
- Resource Vault pickers inside lesson and worksheet forms
- richer worksheet question editing before export

## Known limits

- Authentication is still demo/local oriented, not production-ready
- UI automation tests are not in place yet
- The frontend is still a single-page shell, not route-driven
- Some SQLite fields are still stored as JSON blobs for simplicity

## v1.4 candidate focus areas

- Add UI tests for the workspace shell and module flows
- Add route-based navigation and deeper workspace views
- Add calendar-focused views and scheduling improvements
- Harden auth and add user settings
- Add search across modules
- Add notifications and richer cross-module workflow support
