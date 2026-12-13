# Joining Your Organisation

If your organisation manages its email domain on Opteryx, signing in with your work address - `you@acme.com` - connects you to your organisation's billing account rather than leaving you to set one up. This page explains what you'll see, and what the messages mean.

Your organisation's billing admins set this up. If you're one of them, see [Managing your email domain](/docs/guides/managing-your-email-domain). For the background, see [Managed email domains](/docs/core-concepts/email-domains).

## What changes for you

When your organisation manages your email domain:

- **You belong with its billing account.** Once you join, your Opteryx usage is charged there, not to you. Joining isn't automatic at sign-in: you do it from the Billing page, below.
- **You can't create a billing account of your own**, and other organisations can't add you to theirs.
- **You may be able to join without an invite**, if your organisation has turned on auto-join.

It doesn't stop other organisations sharing data with you. Someone at a partner company can still give you access to one of their existing workspaces; that's about what you can see, not who pays.

## Joining

Open **Billing** in Opteryx Studio. If you don't belong to a billing account yet, the page tells you where you stand. It is one of these.

### You can join

Titled *Your organisation uses Opteryx*:

> Your organisation manages acme.com on Opteryx. Join its billing account as a member - you won't need one of your own.

Choose **Join your organisation**. You're added as a **member**, and given read access to any workspaces your organisation has chosen for new people. The page reloads showing your organisation's account.

As a member, your usage is charged to the organisation and you can see what it costs. Changing the account or who is on it is for its billing admins. [Billing accounts](/docs/core-concepts/billing-accounts) lists what each role can do.

### You need to confirm your address first

Also titled *Your organisation uses Opteryx*:

> Confirm you@acme.com first, to prove it's yours.

Before you can join, Opteryx needs to know the address is really yours. Signing in with a provider isn't proof enough on its own.

1. Choose **Send confirmation email**.
2. Open the email, *Confirm your Opteryx email address*. It names the Opteryx account it's for - if you don't recognise the account, don't click.
3. Follow the link, and choose **Confirm my email address** on the page it opens. (Opteryx asks you to click, rather than confirming as soon as the page loads, so that email security scanners that open links can't use it up.)
4. Back on **Billing**, choose **I've confirmed it**. You'll then see **Join your organisation**.

The link works for 24 hours, and once. You can ask for another one a minute after the last.

### You need an invite

Titled *Your organisation manages acme.com*:

> Accounts for acme.com are managed by your organisation, so you can't create one of your own. Ask its administrators to invite you.

Your organisation hasn't turned on auto-join, or it is paused for now. Ask your organisation's administrators to invite you. If they have given a contact address, it's shown here.

### More than one organisation

Titled *More than one organisation*:

> Your email addresses belong to more than one organisation's managed domains, so the account you belong to can't be determined.

You have signed in with addresses from two organisations that both manage their domain on Opteryx - a work address from each of two employers, for example. Opteryx can't choose between them. Contact [support](/docs/support/getting-help).

## If you have an invite waiting

A pending invite counts as your billing account until you deal with it, so Billing shows it first, ahead of anything about your organisation:

- **An invite you can accept** shows **Accept invite** and **Decline**.
- **An invite from a different organisation** can't be accepted while your organisation manages your domain. Billing says so and offers **Decline invite**; once it's gone, Billing shows the panel for joining your organisation.
- **An expired invite** still holds your place until you clear it. Choose **Clear invite**, then ask for a new one if you still want it.

The invite email's link, and the notification Studio shows you, both open Billing.

## If you're already in another billing account

If you already belong to one, nothing happens automatically. You stay where you are. Your organisation's billing admins can see that you're in another account, and can move you to theirs; when they do, you leave the old account and join theirs as a member. Your access to workspaces in the old account is left to that account's admins.

## Messages you might see

| Message | What it means | What to do |
| --- | --- | --- |
| *Accounts for acme.com are managed by your organisation. Ask an administrator to invite you.* | You tried to create a billing account, or accept an invite from a different organisation. | Ask your organisation's administrators to invite you. |
| *Accounts for acme.com join your organisation automatically once your email address is confirmed.* | You tried to join before confirming your address. | Confirm it from the emailed link, then try again. |
| *Your email addresses belong to more than one organisation's managed domains.* | Two organisations manage domains you have addresses in. | Contact support. |
| *We could not read a usable email address for your sign-in …* | Opteryx couldn't find an email address on your sign-in to check. | Sign in with a provider that shares your email address, or contact support. |
| *Please try again in a moment.* | Opteryx couldn't check your domain just then. | Try again shortly. |

If you're inviting someone else and see *Accounts for acme.com are managed by another organisation; its administrators must invite this person*, their domain belongs to another organisation's billing account, and only that organisation can add them.

## Contractors and multiple employers

If you work with an organisation but your address is in its domain only for convenience - a contractor with an `@acme.com` address who also works elsewhere - ask its billing admins to add your address to their **exempt addresses**. Exempt addresses aren't locked to the organisation and are never joined to it automatically.

A personal address (`you@gmail.com`) never locks you to anyone. But the lock looks at every address on your Opteryx account: if you have ever signed in with `you@acme.com` as well, you are locked to Acme's account whichever address you sign in with.
