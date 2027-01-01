---
title: SHOW SERVICE ACCOUNTS Statement — Opteryx Reference
description: SQL SHOW SERVICE ACCOUNTS statement syntax for listing the service accounts on your Opteryx billing account
---

# SHOW SERVICE ACCOUNTS

The `SHOW SERVICE ACCOUNTS` statement lists every service account on your billing account,
one row each, ordered by name.

## Syntax

~~~sql
SHOW SERVICE ACCOUNTS;
~~~

## Examples

~~~sql
SHOW SERVICE ACCOUNTS;
~~~

## Result

| Column | Type | Description |
| --- | --- | --- |
| `client_id` | `VARCHAR` | The account's name |
| `description` | `VARCHAR` | What it is for, or `NULL` |
| `contact` | `VARCHAR` | The person to ask about it: its creator, unless somebody else was named |
| `contact_stale` | `BOOLEAN` | `TRUE` if the contact is no longer on the billing account |
| `created_by` | `VARCHAR` | Who created it |
| `status` | `VARCHAR` | The account's status, normally `active` |
| `created_at` | `VARCHAR` | When it was created, as ISO 8601 text |

## Who May List

Any active member of the billing account. You see all of its service accounts, not only
the ones you created.

## Notes

- Being able to see an account doesn't let you manage it, or see its credentials.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [CREATE SERVICE ACCOUNT](create-service-account)
- [COMMENT ON SERVICE ACCOUNT](comment-on-service-account)
- [SHOW CREDENTIALS](show-credentials)
