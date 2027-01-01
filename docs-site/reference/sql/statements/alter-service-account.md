---
title: ALTER SERVICE ACCOUNT Statement — Opteryx Reference
description: SQL ALTER SERVICE ACCOUNT statement syntax and examples for adding and revoking a service account's credentials in Opteryx
---

# ALTER SERVICE ACCOUNT

The `ALTER SERVICE ACCOUNT` statement adds or revokes a service account's credentials. A
federated credential lets a GitHub Actions workflow or a Google Cloud service account sign
in with the token its own platform issues, so there is no secret to store.

## Syntax

~~~sql
ALTER SERVICE ACCOUNT account_name
  ADD FEDERATED CREDENTIAL PROVIDER 'provider' SUBJECT 'subject'
  [ LABEL 'label' ]
  [ WITH ( key = 'value' [, ...] ) ];

ALTER SERVICE ACCOUNT account_name DROP CREDENTIAL 'credential_id';
~~~

## Parameters

- **`account_name`** — the service account to change.
- **`PROVIDER`** and **`SUBJECT`** — who may sign in as the account. The subject is always
  a number, not a name:

  | Provider | Who may sign in | Subject |
  | --- | --- | --- |
  | `github` | Workflows in one GitHub repository | The repository's id |
  | `github-org` | Workflows in every repository one GitHub organization or user owns | The organization's or user's id |
  | `google` | One Google Cloud service account | The service account's unique id |

- `LABEL` — a readable name for the subject, such as `acme/scanner`. It is shown when
  credentials are listed and never used to decide who may sign in.
- `WITH (...)` — conditions the sign-in must also meet. Each must match exactly:

  | Key | Providers | Matches |
  | --- | --- | --- |
  | `branch` | `github`, `github-org` | The branch the workflow runs on, such as `main` |
  | `workflow` | `github`, `github-org` | One workflow file on one branch: `<owner>/<repo>/.github/workflows/<file>@<branch>` |
  | `environment` | `github`, `github-org` | The GitHub environment the job names |
  | `ref` | `github`, `github-org` | A full ref, such as `refs/tags/v1`. Use it instead of `branch` for anything that is not a branch |
  | `job_workflow_ref` | `github`, `github-org` | The same as `workflow`, with the ref written in full |
  | `email` | `google` | The service account's email address |

- **`DROP CREDENTIAL 'credential_id'`** — the credential to revoke, by the id that
  [SHOW CREDENTIALS](show-credentials) lists.

## Examples

### Let One Workflow Sign In

~~~sql
ALTER SERVICE ACCOUNT scanbot
  ADD FEDERATED CREDENTIAL PROVIDER 'github' SUBJECT '123456789'
  LABEL 'acme/scanner'
  WITH (workflow = 'acme/scanner/.github/workflows/scan.yaml@main');
~~~

### Let a Whole Organization Sign In From One Branch

~~~sql
ALTER SERVICE ACCOUNT scanbot
  ADD FEDERATED CREDENTIAL PROVIDER 'github-org' SUBJECT '9876543'
  LABEL 'acme'
  WITH (branch = 'main');
~~~

### Let a Google Cloud Service Account Sign In

~~~sql
ALTER SERVICE ACCOUNT nightly_loader
  ADD FEDERATED CREDENTIAL PROVIDER 'google' SUBJECT '114835721098765432109'
  LABEL 'loader@my-project.iam.gserviceaccount.com';
~~~

### Revoke a Credential

~~~sql
ALTER SERVICE ACCOUNT scanbot
  DROP CREDENTIAL '3f2b0c94-9c1e-4a55-9f4a-0f6f2e5f2a7d';
~~~

## Result

`ADD FEDERATED CREDENTIAL` returns the credential it added:

| Column | Type | Description |
| --- | --- | --- |
| `client_id` | `VARCHAR` | The service account |
| `credential_id` | `VARCHAR` | The new credential's id, which `DROP CREDENTIAL` takes |
| `provider` | `VARCHAR` | The provider |
| `subject` | `VARCHAR` | The subject |
| `label` | `VARCHAR` | The label, or `NULL` |
| `constraints` | `VARCHAR` | The conditions, as `key=value` pairs. `branch` is shown as `ref`, and `workflow` as `job_workflow_ref` |
| `audience` | `VARCHAR` | The audience the workload must ask its platform for |

`DROP CREDENTIAL` returns `client_id`, `credential_id` and a `status` of `revoked`.

## Who May Alter

A billing admin, or the account's creator while they still qualify. See
[who may manage a service account](create-service-account#who-may-create).

## Notes

- **Add a condition to any GitHub credential that can do more than read.** Without one,
  every workflow on every branch of the repository can sign in as the account.
- **`branch` and `workflow` check different things for a reusable workflow.** `workflow` is
  the shared file that is called, and `branch` is the branch of the repository calling it.
- **`branch` refuses every pull request run**, because GitHub runs those on
  `refs/pull/<number>/merge` rather than on a branch.
- `workflow` must end in `@<branch>`, and `branch` takes a branch's name rather than a full
  ref. Anything else is refused, because it would never match.
- `DROP CREDENTIAL` revokes access tokens as well as federated credentials.
- SQL can't create an access token, because the secret would be saved with the query's
  results. Use the [Authentication API](/docs/reference/api/authentication-api) for that.
- Available where the deployment provides an identity service, as opteryx.app does;
  embedded and command-line sessions refuse the statement.
- It must be the only statement in its submission.

## See Also

- [CREATE SERVICE ACCOUNT](create-service-account)
- [SHOW CREDENTIALS](show-credentials)
- [Credential-less authentication](/docs/guides/oidc-authentication)
