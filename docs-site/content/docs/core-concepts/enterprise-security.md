---
title: Enterprise Security - Domain Locking, Access Control and Data Protection
description: The controls Opteryx gives an organisation. Lock your people to your billing account with a verified email domain, grant access by role, stop automated copies of your data, and run workloads without stored secrets.
---

# Enterprise Security

If you run Opteryx for an organisation, you can control whose billing account your people belong to, what they can reach, and whether your data can be copied elsewhere. This page lists those controls and where to set each one up.

## Lock Your People to Your Billing Account

Prove that you own your email domain, such as `acme.com`, and Opteryx locks everyone with an address in it to your billing account:

- Other organisations can't add them to their billing accounts.
- They can't create a billing account of their own.
- You can let them join yours without an invite, as members. This is off until you turn it on.

You prove ownership with a DNS record, which Opteryx checks again every day. If the record disappears, the lock stays on for a 14-day grace period and your billing admins are notified.

To set it up, a billing admin opens **Billing → Domains** in Opteryx Studio and follows [Managing your email domain](/docs/guides/managing-your-email-domain).

> Be Aware: the lock covers billing account membership, not data access or sign-in. Another organisation can still share its data with your people, and anyone already in another billing account stays there until you move them. [Managed email domains](/docs/core-concepts/email-domains#what-it-does-not-do) explains the limits.

## Other Controls

| To do this | Use | Who sets it |
| --- | --- | --- |
| Decide who can read, write or manage each dataset | [Roles and grants](/docs/core-concepts/access-and-permissions) | Owners of the data |
| Stop tables and materialized views in other workspaces from copying your data | [Egress protection](/docs/reference/sql/statements/alter-workspace#egress-protection), on by default | Workspace owners |
| Stop a whole workspace from being deleted | [Deletion protection](/docs/reference/sql/statements/alter-workspace#deletion-protection), on by default | Workspace owners |
| Give a program its own identity, which stays when its creator leaves | [Service accounts](/docs/reference/sql/statements/create-service-account) | Members of the billing account |
| Let GitHub Actions or Google Cloud workloads sign in with no stored secret | [Credential-less authentication](/docs/guides/oidc-authentication) | Whoever manages the service account |
| Read private buckets with a credential nobody can read back | [Secrets](/docs/reference/sql/advanced/adv-secret-management) | Workspace owners |

Egress protection stops automated copies, not people. Anyone who can read your data can still download the results of a query, so grant access only to those who need it.

## Keep Opteryx on Your Own Network

[Opteryx Box](/docs/guides/opteryx-box) is the self-hosted version. It has a single password instead of the accounts and roles described here, so read [Running Opteryx Box safely](/docs/guides/opteryx-box-security) before other people use it.

## Report a Vulnerability

Please report security problems privately. [Getting help](/docs/support/getting-help#reporting-a-security-vulnerability) says how.
