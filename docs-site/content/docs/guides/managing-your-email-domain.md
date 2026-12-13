# Managing Your Email Domain

This guide takes a billing admin through claiming your organisation's email domain, proving you own it, deciding what it enforces, and looking after it afterwards. For what domain locking is - and, importantly, what it does not do - read [Managed email domains](/docs/core-concepts/email-domains) first.

You need to be a **billing admin** of the billing account, and able to add a DNS record for the domain (or know who can).

Everything here is in Opteryx Studio under **Billing → Domains**.

## 1. Add the domain

1. Open **Billing** and scroll to **Domains**.
2. Choose **Add domain**, enter the domain - `acme.com`, not an email address - and add it.

The domain appears as **Not verified**, with a DNS record to publish. Nothing changes for anyone yet.

You can't add:

- **A public email provider** such as `gmail.com`, `outlook.com`, `icloud.com` or `proton.me`. Nobody owns those on behalf of their users.
- **A domain another billing account has already verified.** You'll see *Another billing account has already verified this domain.* If you believe it is yours, contact [support](/docs/support/getting-help).

Enter an internationalised domain in its `xn--` (punycode) form, for example `xn--mnchen-3ya.de` for `münchen.de`.

Another account having *added* the domain without verifying it doesn't stop you. Whoever verifies first holds it.

## 2. Publish the DNS record

Opteryx shows a TXT record like this:

| Type | Name | Value |
| --- | --- | --- |
| TXT | `opteryx-domain-verification.acme.com` | `3f9a1c7e5b2d48e6a0c4f8b1d9e7a253` |

The value is specific to your billing account and the domain. It never changes, so if you remove the domain and add it again later, the record stays the same.

Add it at your DNS provider. The one thing that commonly goes wrong is the **Name** field:

| Provider | Enter as the name |
| --- | --- |
| Cloudflare, GoDaddy, Namecheap, Squarespace, most registrars | `opteryx-domain-verification` - they add `.acme.com` themselves |
| Google Cloud DNS, Amazon Route 53 | `opteryx-domain-verification.acme.com` - the full name |

If you type the full name into a provider that adds the domain itself, the record ends up at `opteryx-domain-verification.acme.com.acme.com`, and Opteryx won't find it. The Billing page shows the short form under the record for exactly this reason.

Other notes:

- Paste the value exactly. It is compared character for character; some providers add quotes around TXT values, which is fine.
- Other TXT records at the same name don't get in the way.
- **Leave the record in place.** Opteryx checks it every day. Remove it, and after a grace period the domain stops being locked (see [If the record goes missing](#if-the-record-goes-missing)).

## 3. Check DNS

Choose **Check DNS**. Opteryx looks the record up and, if it matches, marks the domain **Verified**. From this moment, people with an address in the domain can only be added to your billing account.

If the check fails:

- ***No record found at …*** - the lookup worked, but no record at that name has the right value. Check the name (see the table above) and the value. New records can take a few minutes to appear, occasionally longer.
- ***Couldn't look up …*** - the lookup itself failed. If you have just published the record, DNS may not have caught up yet. Wait a few minutes and check again.

Once verified, Opteryx shows how many people with addresses in the domain already belong to **other** billing accounts, and offers to review them (step 5).

## 4. Decide what the domain enforces

Choose **Edit policy** on a verified domain.

| Setting | Default | What it does |
| --- | --- | --- |
| **Auto-join** | Off | People with a confirmed address in the domain can join this account as members without an invite: the Billing page offers it to them, and trying to create their own billing account joins them instead. Off, they can only join by your invite. |
| **Include subdomains** | Off | Addresses like `name@eu.acme.com` count too. |
| **Default workspaces** | None | Workspaces people are granted **read** access to when they auto-join. Up to 20, and only this account's own workspaces - any others are skipped. |
| **Exempt addresses** | None | Addresses that are not locked to this account and are never auto-joined - contractors who work for other organisations, for instance. One per line, up to 500, each in the domain or one of its subdomains. |
| **Contact for people who are refused** | None | An address shown to someone told they need an invite, so they know who to ask. Leave it empty to show none. It doesn't have to be in the domain. |

Everyone joins as a **member**. To make someone a billing admin, promote them on the **Members** section once they have joined.

Some things to know before you turn on auto-join:

- **People must confirm their address first.** Opteryx emails them a link. Until they confirm, they're asked to - they don't join on the strength of a sign-in provider saying their address is verified.
- **Auto-join never moves anyone.** Someone already in another billing account isn't pulled across. That is step 5, and it is your decision per person.
- **It isn't instant.** Nobody is added the moment they sign in; they join when they choose to on Billing, or when they try to create an account. Until then they belong to no billing account.
- **It pauses while the domain is at risk** (see below), and resumes on its own when the record is back.

## 5. People already in other billing accounts

Verifying a domain doesn't move anyone. People who already belong to another billing account, and have an address in your domain, stay where they are. Choose **People elsewhere** to see them. Each entry shows their address, the billing account they're in, and their role there.

For each person you can:

- **Move here** - they leave the other billing account and join yours as a member, with read access to your default workspaces. Their access to the other account's workspaces is left as it is; that account's admins manage it.
- **Leave there** - mark them as left where they are. They stay in the other account.

**Move here** isn't offered while something would make the move unsafe. The entry says what:

- they haven't confirmed the address, so it isn't proven to be theirs;
- they are the only billing admin of their account, which would be left with nobody to manage or pay it;
- they are the contact for a service account in their account.

Those need resolving with the person, or the other account's admins, first. If moving someone would leave the other account empty, the confirmation says so, and names the workspaces that would have nobody to manage them.

People on your exempt list aren't shown here.

## If the record goes missing

Opteryx re-checks every verified domain once a day. If the record has gone:

1. The domain is marked **At risk**, and a 14-day grace period starts. Every billing admin of the account gets a notification in Studio. Auto-join pauses; the lock stays.
2. Halfway through, admins are notified again.
3. Put the record back, then choose **Check DNS**. The domain is verified again straight away, and auto-join resumes. The daily check would also notice, within a day.
4. If the grace period ends with the record still missing, the domain **lapses**: the lock lifts, and admins are notified. Nobody is removed from your account. To lock it again, publish the record and choose **Check DNS**.

The domain's entry shows when the grace period ends. A DNS lookup that fails - as opposed to one that finds no record - doesn't count against you.

## Removing a domain

Choose **Remove domain** and type the domain name to confirm. The lock lifts at once:

- people with an address in the domain can join other billing accounts again;
- auto-join stops;
- nobody already in your account is removed.

The domain stays in the list, marked **Lapsed**, as a record of who held it and when. A domain whose record went missing for the whole grace period ends up the same way.

To lock a lapsed domain again, publish the record and choose **Check DNS**. The DNS record is the same one. **Its previous policy comes back with it** - auto-join, default workspaces, exempt addresses and contact - so check **Edit policy** straight after.

To take a lapsed domain out of the list, choose **Remove domain** on it. Its policy goes with it: if you add the domain again later, you set it up from scratch (the DNS record is still the same).

## Troubleshooting

| You see | What it means |
| --- | --- |
| *… is a public email provider and cannot be claimed by an account* | Public providers can't be claimed. |
| *Another billing account has already verified this domain.* | Someone else holds it. Contact support if it is yours. |
| *'…' is not a valid domain name* | Check the spelling. Internationalised domains go in their `xn--` form. |
| *No record found at …* | Wrong name or wrong value. See [step 2](#2-publish-the-dns-record). |
| *Couldn't look up …* | The lookup failed. Usually propagation; try again in a few minutes. |
| *verify the domain before configuring what its claim enforces* | Policy can only be set once the domain is verified. |
| *at most 20 default workspaces* / *at most 500 guest addresses* | The policy limits. |
| *'…' is not an address in acme.com or a subdomain of it* | Exempt addresses must be in the domain. |
| *… was being changed by another request at the same time; retry* | Two changes collided. Try again. |
| An invite you send is refused with *Accounts for … are managed by another organisation* | The address you invited, or one already on that person's Opteryx account, is in a domain another billing account holds. Its administrators must invite them. |

## Using the API

Everything on this page is also available through the [Control API](/docs/reference/api/control-api), under the **Domains** endpoints: `/v1/accounts/{account_id}/domains` and the routes beneath it. They need a billing admin's token.
