---
title: SHOW CREDENTIALS Statement — Opteryx Reference
description: SQL SHOW CREDENTIALS FOR SERVICE ACCOUNT statement syntax for listing a service account's credentials in Opteryx, without their secrets
---

# SHOW CREDENTIALS

The `SHOW CREDENTIALS FOR SERVICE ACCOUNT` statement lists a service account's
credentials, one row each. It never returns a secret.

## Syntax

~~~sql
SHOW CREDENTIALS FOR SERVICE ACCOUNT account_name;
~~~

## Parameters

- **`account_name`** — the service account whose credentials to list.

## Examples

~~~sql
SHOW CREDENTIALS FOR SERVICE ACCOUNT scanbot;
~~~

## Result

| Column | Type | Description |
| --- | --- | --- |
| `credential_id` | `VARCHAR` | The id that `DROP CREDENTIAL` takes |
| `type` | `VARCHAR` | `github-oidc`, `github-org-oidc` or `google-oidc` for a federated credential; the type it was created with for an access token |
| `provider` | `VARCHAR` | `github`, `github-org` or `google`; `NULL` for an access token |
| `subject` | `VARCHAR` | The id that may sign in; `NULL` for an access token |
| `label` | `VARCHAR` | The readable name given to the subject |
| `constraints` | `VARCHAR` | The conditions a sign-in must meet, as `key=value` pairs |
| `description` | `VARCHAR` | What an access token is for, if it was given a description |
| `created_at` | `VARCHAR` | When it was created |
| `expires_at` | `VARCHAR` | When it expires; empty if it never does |
| `last_used_at` | `VARCHAR` | When it was last used to sign in; `NULL` if it never has been |

Times are ISO 8601 text.

## Who May List

A billing admin, the account's creator while they still qualify, or the service account
itself. See [who may manage a service account](create-service-account#who-may-create).

## Notes

- Check `last_used_at` before revoking a credential, to see whether something still uses it.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [ALTER SERVICE ACCOUNT](alter-service-account), to add or revoke a credential
- [SHOW SERVICE ACCOUNTS](show-service-accounts)
- [SHOW SECRETS](show-secrets), for the credentials a workspace stores to read private buckets
