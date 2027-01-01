---
title: DROP SERVICE ACCOUNT Statement — Opteryx Reference
description: SQL DROP SERVICE ACCOUNT statement syntax and examples for deleting a service account and its credentials in Opteryx
---

# DROP SERVICE ACCOUNT

The `DROP SERVICE ACCOUNT` statement deletes a service account and all of its credentials.
It can't be undone.

## Syntax

~~~sql
DROP SERVICE ACCOUNT [ IF EXISTS ] account_name;
~~~

## Parameters

- **`account_name`** — the service account to delete.
- `IF EXISTS` — succeed without changing anything if your billing account has no service
  account with this name.

## Examples

### Revoke Its Grants, Then Drop It

Submit these one at a time:

~~~sql
REVOKE WRITER ON COLLECTION security.scans FROM USER scanbot;
~~~

~~~sql
DROP SERVICE ACCOUNT scanbot;
~~~

### Drop It Only If It Exists

~~~sql
DROP SERVICE ACCOUNT IF EXISTS scanbot;
~~~

## Result

| Column | Type | Description |
| --- | --- | --- |
| `client_id` | `VARCHAR` | The service account |
| `status` | `VARCHAR` | `dropped`, or `not found` when `IF EXISTS` found nothing to delete |

## Who May Drop

A billing admin, or the account's creator while they still qualify. See
[who may manage a service account](create-service-account#who-may-create).

## Notes

- **Revoke its grants first.** Dropping the account doesn't remove them, and the name
  becomes free for anyone to take. A new account with the same name would have the old
  one's access.
- Dropping an account frees its place in your plan.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [CREATE SERVICE ACCOUNT](create-service-account)
- [REVOKE](revoke)
- [SHOW GRANTS ON](show-grants-on)
