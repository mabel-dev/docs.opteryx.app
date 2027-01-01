---
title: COMMENT ON SERVICE ACCOUNT Statement — Opteryx Reference
description: SQL COMMENT ON SERVICE ACCOUNT statement syntax and examples for describing a service account in Opteryx
---

# COMMENT ON SERVICE ACCOUNT

The `COMMENT ON SERVICE ACCOUNT` statement replaces or clears a service account's
description.

## Syntax

~~~sql
COMMENT ON SERVICE ACCOUNT account_name IS { 'comment' | NULL };
~~~

## Parameters

- **`account_name`** — the service account to describe.
- **`'comment'`** — the new description. It replaces the old one.
- **`NULL`** — clear the description.

## Examples

### Change a Description

~~~sql
COMMENT ON SERVICE ACCOUNT scanbot IS 'Uploads code scan results every night';
~~~

### Clear a Description

~~~sql
COMMENT ON SERVICE ACCOUNT scanbot IS NULL;
~~~

## Result

| Column | Type | Description |
| --- | --- | --- |
| `client_id` | `VARCHAR` | The service account |
| `status` | `VARCHAR` | `updated` |

## Who May Comment

Any active member of the billing account the service account belongs to. A description
gives no access to anything, so changing one doesn't need a billing admin.

## Notes

- There is no `IF EXISTS`: a name that is not on your billing account is refused.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [CREATE SERVICE ACCOUNT](create-service-account)
- [SHOW SERVICE ACCOUNTS](show-service-accounts)
- [COMMENT](comment), for tables and views
