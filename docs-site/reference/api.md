<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# API Reference

This section documents the HTTP APIs exposed by Opteryx services.

## Generated from OpenAPI

- [Authentication API](/docs/reference/api/authentication-api) — Authentication, OAuth 2.0, OpenID Connect discovery, JWKS publication, and client credential management.
- [Control API](/docs/reference/api/control-api) — Billing accounts and membership, payment methods and invoices, workspace lifecycle and catalogs, and the notification feed behind the Studio bell. Access policies are granted in SQL rather than here — see GRANT and REVOKE.
- [Jobs API](/docs/reference/api/jobs-api) — Job submission, execution status tracking, result retrieval, recent-query listing, and edit-time statement checking.
- [OData API](/docs/reference/api/odata-api) — OData service discovery, metadata, and dataset query endpoints for compatible clients and BI tools.
- [Upload API](/docs/reference/api/upload-api) — Agree the column types before any data is sent, then upload files against that agreement and commit them as one snapshot.

The same specifications are also published at [api-docs.opteryx.app](https://api-docs.opteryx.app), with a machine-readable index for agents.
