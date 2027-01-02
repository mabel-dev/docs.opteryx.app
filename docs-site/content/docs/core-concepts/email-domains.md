# Managed Email Domains

An organisation can prove it owns an email domain - `acme.com`, say - and tie that domain to its [billing account](/docs/core-concepts/billing-accounts). From then on, people who sign in to Opteryx with an `@acme.com` address belong with that account:

- **They can only be added to that billing account.** Another organisation cannot invite them into its billing account, and they cannot create a billing account of their own.
- **They can join it without an invite**, if the account turns on auto-join. They confirm their email address, then join from the Billing page - or are joined automatically if they try to create a billing account of their own.

This is for companies that want their people's Opteryx usage in one place, paid for by the company, rather than scattered across personal accounts and other organisations' invoices.

Setting it up is covered in [Managing your email domain](/docs/guides/managing-your-email-domain). What it looks like from the other side - someone signing in with a managed address - is in [Joining your organisation](/docs/guides/joining-your-organisation).

## What it does not do

Domain locking controls **billing-account membership**, and nothing else. Read this section before you describe the feature to anyone, because the easy summary - "our people can't use Opteryx anywhere else" - is not what it does.

- **It does not stop other organisations sharing data with your people.** Being a member of a billing account is about who pays, not what you can see (see [Billing accounts](/docs/core-concepts/billing-accounts)). Another organisation can't name someone with an `@acme.com` address as one of a new workspace's initial users, but it can grant them access to one of *its* existing workspaces afterwards, and they can query it. Their usage there is charged to that organisation, not to you.
- **It does not move anyone.** Verifying a domain does not pull in people who already belong to another billing account. You see who they are and decide, one at a time, whether to move them or leave them where they are.
- **It does not remove anyone.** Removing a domain, or letting it lapse, lifts the lock. Nobody is taken out of your account.
- **It does not control how people sign in.** You can't yet restrict your people to one identity provider, or require MFA, in Opteryx. Domain locking applies to whoever signs in with an address in the domain, however they signed in.
- **It does not cover personal addresses.** Someone who signs in with `jo@gmail.com` is not locked, even if they work for you. Public email providers (Gmail, Outlook, iCloud, Yahoo, Proton and others) cannot be claimed at all.

## Who is locked

A person is locked to your account when **any** email address on their Opteryx account is in your domain - including addresses they have not confirmed. If they have signed in with Google as `jo@acme.com` and with GitHub as `jo@personal.dev`, the `acme.com` address is enough.

Confirmation matters for *joining*, not for being locked: nobody is placed in your account on the strength of an address they haven't proved they own. See [Auto-join](#auto-join).

Two things narrow who is locked:

- **Subdomains are off by default.** A claim on `acme.com` does not cover `eu.acme.com` unless you turn on **Include subdomains**. If `eu.acme.com` is claimed on its own, the most specific claim decides.
- **Exempt addresses.** You can list individual addresses - contractors who work for several organisations, say - that are not locked and are never auto-joined.

The lock is checked when someone is **added**: invited to a billing account, accepting an invite, creating an account, joining, or being named as an initial user of a new workspace. It is not applied to memberships that already exist. People already in your account are unaffected, and people already in another organisation's account stay there until you decide otherwise.

## Auto-join

Auto-join is **off** when a domain is first verified. Turn it on, and someone with an address in your domain can join your billing account themselves, as a **member**. They do it from the **Billing** page, which offers to join them; trying to create a billing account of their own joins them instead. It happens once:

1. their address is **confirmed** - they have clicked the link Opteryx emails them. A sign-in provider saying an address is verified is not enough on its own;
2. they don't already belong to, or have a pending invite to, another billing account; and
3. your claim is **verified**, not [at risk](#if-the-dns-record-disappears).

Opteryx then adds them, and grants them read access to your **default workspaces**, if you have set any. Everyone joins as a member. Promote people individually once they have joined.

With auto-join off, the domain is still locked: people in it are told to ask your administrators for an invite.

## The life of a claim

| Status | What it means | Locked? | Auto-join? |
| --- | --- | :---: | :---: |
| **Not verified** | Claimed, but the DNS record hasn't been found yet. Nothing changes for anyone. | | |
| **Verified** | The DNS record was found. Opteryx checks it again every day. | <img src="/images/square-check.svg" alt="Yes" class="table-check" /> | <img src="/images/square-check.svg" alt="Yes" class="table-check" /> if on |
| **At risk** | The daily check couldn't find the record. A grace period has started. | <img src="/images/square-check.svg" alt="Yes" class="table-check" /> | Paused |
| **Lapsed** | The record stayed missing for the whole grace period, or an administrator removed the domain. The entry stays in the list as a record of who held it and when, until an administrator removes it. | | |

Removing a domain that was never verified deletes it outright.

Only one billing account can hold a verified claim on a domain. While you hold it, nobody else can add it.

### If the DNS record disappears

Opteryx looks for your verification record once a day. If it can't find it:

- The claim becomes **at risk**, and a **14-day grace period** starts. Your billing admins get a notification in Opteryx Studio, and another halfway through.
- **The lock stays.** People in your domain still can't be added elsewhere.
- **Auto-join pauses.** New people are told to ask for an invite.
- If the record comes back, the next check - or an administrator pressing **Check DNS** - puts the claim back to verified, and auto-join resumes.
- If it is still missing when the grace period ends, the claim **lapses**: the lock lifts, and your admins are notified. Nobody is removed from your account. Publishing the record and verifying again restores it.

A DNS lookup that *fails* - a timeout, a resolver outage - is not the same as a record that is missing. Failed lookups never start, advance or end a grace period. Only a lookup that succeeded and found no record counts.

Why keep the lock but pause auto-join? A missing record usually means someone moved DNS providers and forgot a record. Sometimes it means the domain changed hands. Keeping the lock for two weeks costs you nothing in the first case. Pausing auto-join means that in the second case, the new owner's people are not quietly placed in your account.

## Privacy

Opteryx never tells someone *which* billing account holds their domain. A person told they need an invite sees the domain and, if you have set one, a **contact address** you chose - not your account's name. Lookups that check whether an address is managed answer yes or no, and are rate-limited.

The one place another organisation's name appears is to you, as a billing admin of the claiming account: the list of people who were already elsewhere names the account each of them is in, so you can decide what to do.

## Who can do what

Everything about a domain - adding it, verifying it, its policy, the people elsewhere, removing it - is for **billing admins** of the account. Members can't see the account's domains.

## Related

- [Enterprise security](/docs/core-concepts/enterprise-security) - the other controls for organisations
- [Managing your email domain](/docs/guides/managing-your-email-domain) - setting it up, step by step
- [Joining your organisation](/docs/guides/joining-your-organisation) - what people in your domain see
- [Billing accounts](/docs/core-concepts/billing-accounts)
- [Security & Permissions](/docs/core-concepts/access-and-permissions) - workspace access, which domain locking does not control
