---
title: CREATE SERVICE ACCOUNT Statement — Opteryx Reference
description: SQL CREATE SERVICE ACCOUNT statement syntax and examples for creating a machine identity in Opteryx
---

# CREATE SERVICE ACCOUNT

The `CREATE SERVICE ACCOUNT` statement creates an identity for a program, such as a
scheduled job or a CI workflow, on your billing account. A new service account can't
sign in or read anything until you give it a credential and a grant.

## Syntax

~~~sql
CREATE SERVICE ACCOUNT [ IF NOT EXISTS ] account_name [ COMMENT 'description' ];
~~~

## Parameters

- **`account_name`** — one identifier, with no workspace in front: a service account
  belongs to a billing account, not to a workspace. 4 to 64 characters, starting with a
  letter, then letters, digits or underscores. Names are case-insensitive and stored in
  lowercase.
- `COMMENT 'description'` — what the account is for. Change it later with
  [COMMENT ON SERVICE ACCOUNT](comment-on-service-account).
- `IF NOT EXISTS` — succeed without changing anything if your billing account already has
  a service account with this name.

## Examples

### Create an Account

~~~sql
CREATE SERVICE ACCOUNT scanbot COMMENT 'Uploads code scan results';
~~~

### Create It Only If It Is Missing

~~~sql
CREATE SERVICE ACCOUNT IF NOT EXISTS scanbot;
~~~

### Set Up a GitHub Workflow

Submit these one at a time. The first creates the account, the second lets one GitHub
repository sign in as it, and the third gives it access to data:

~~~sql
CREATE SERVICE ACCOUNT scanbot COMMENT 'Uploads code scan results';
~~~

~~~sql
ALTER SERVICE ACCOUNT scanbot
  ADD FEDERATED CREDENTIAL PROVIDER 'github' SUBJECT '123456789'
  LABEL 'acme/scanner'
  WITH (workflow = 'acme/scanner/.github/workflows/scan.yaml@main');
~~~

~~~sql
GRANT WRITER ON COLLECTION security.scans TO USER scanbot;
~~~

## Result

| Column | Type | Description |
| --- | --- | --- |
| `client_id` | `VARCHAR` | The account's name, in lowercase |
| `status` | `VARCHAR` | `created`, or `exists` when `IF NOT EXISTS` found it already there |

## Who May Create

Any active member of a billing account, up to the number of service accounts its plan
allows. The account belongs to the billing account, so it stays when its creator leaves.

After that, a service account can be managed (dropped, and its credentials listed, added
or revoked) by:

- a billing admin of the billing account
- its creator, while they are still a member of the billing account. If the account is
  named after a workspace, they must also still own that workspace.

## Notes

- **Names are shared with every other account on the platform**, people included, and go
  to whoever takes them first. `IF NOT EXISTS` doesn't help with a name that somebody else
  holds: that is still refused.
- **Names starting with a workspace's name and an underscore are kept for that workspace's
  owners.** If there is a workspace called `acme`, only its owners can create
  `acme_loader`.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [ALTER SERVICE ACCOUNT](alter-service-account)
- [DROP SERVICE ACCOUNT](drop-service-account)
- [SHOW SERVICE ACCOUNTS](show-service-accounts)
- [GRANT](grant)
- [Credential-less authentication](/docs/guides/oidc-authentication)
