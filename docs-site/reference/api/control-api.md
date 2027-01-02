<!-- GENERATED FILE - DO NOT EDIT.
     Regenerate with `make sql-docs` from the docs repo root.
     To change what this page says, change the source it is generated from
     (a registrar in opteryx-core, or a service's own OpenAPI description)
     and re-export - a hand edit here is silently overwritten. -->

# Control API

Base URL: https://control.opteryx.app

## Overview

Billing accounts and membership, payment methods and invoices, workspace lifecycle and catalogs, and the notification feed behind the Studio bell. Access policies are granted in SQL rather than here — see GRANT and REVOKE.

## Endpoints

<table class="endpoint-index">
  <thead>
    <tr><th>Service</th><th>Docs</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><span class="ep-name">List Accounts</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts</code></td>
      <td class="ep-doc"><a href="#list-accounts">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Create Account</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts</code></td>
      <td class="ep-doc"><a href="#create-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Account</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code></td>
      <td class="ep-doc"><a href="#get-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Update Account</span><span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code></td>
      <td class="ep-doc"><a href="#update-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Delete Account</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code></td>
      <td class="ep-doc"><a href="#delete-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List domains</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains</code></td>
      <td class="ep-doc"><a href="#list-domains">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Claim a domain</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains</code></td>
      <td class="ep-doc"><a href="#claim-a-domain">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Update a domain&#x27;s policy</span><span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}</code></td>
      <td class="ep-doc"><a href="#update-a-domains-policy">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Remove a domain</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}</code></td>
      <td class="ep-doc"><a href="#remove-a-domain">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List affected people</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>affected</code></td>
      <td class="ep-doc"><a href="#list-affected-people">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Move or leave an affected person</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>affected/<wbr>{identity}</code></td>
      <td class="ep-doc"><a href="#move-or-leave-an-affected-person">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Verify a domain</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>verify</code></td>
      <td class="ep-doc"><a href="#verify-a-domain">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Idp Policy</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code></td>
      <td class="ep-doc"><a href="#get-idp-policy">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Put Idp Policy</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code></td>
      <td class="ep-doc"><a href="#put-idp-policy">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Delete Idp Policy</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code></td>
      <td class="ep-doc"><a href="#delete-idp-policy">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Denials</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy/<wbr>denials</code></td>
      <td class="ep-doc"><a href="#list-denials">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Preview Idp Policy</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy/<wbr>preview</code></td>
      <td class="ep-doc"><a href="#preview-idp-policy">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Invoices</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>invoices</code></td>
      <td class="ep-doc"><a href="#list-invoices">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Invoice</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>invoices/<wbr>{period}</code></td>
      <td class="ep-doc"><a href="#get-invoice">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Start Leaving</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>leaving</code></td>
      <td class="ep-doc"><a href="#start-leaving">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Cancel Leaving</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>leaving</code></td>
      <td class="ep-doc"><a href="#cancel-leaving">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Members</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members</code></td>
      <td class="ep-doc"><a href="#list-members">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Invite Member</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members</code></td>
      <td class="ep-doc"><a href="#invite-member">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Update Member Role</span><span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}</code></td>
      <td class="ep-doc"><a href="#update-member-role">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Remove Member</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}</code></td>
      <td class="ep-doc"><a href="#remove-member">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Accept Invite</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}/<wbr>accept</code></td>
      <td class="ep-doc"><a href="#accept-invite">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Payment Method</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code></td>
      <td class="ep-doc"><a href="#get-payment-method">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Attach Payment Method</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code></td>
      <td class="ep-doc"><a href="#attach-payment-method">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Detach Payment Method</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code></td>
      <td class="ep-doc"><a href="#detach-payment-method">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Service Accounts</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts</code></td>
      <td class="ep-doc"><a href="#list-service-accounts">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Add Service Account</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts</code></td>
      <td class="ep-doc"><a href="#add-service-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Remove Service Account</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts/<wbr>{identity}</code></td>
      <td class="ep-doc"><a href="#remove-service-account">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Create Setup Intent</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>setup-intents</code></td>
      <td class="ep-doc"><a href="#create-setup-intent">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Spend</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>spend</code></td>
      <td class="ep-doc"><a href="#get-spend">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Set Spend Cap</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>spend-cap</code></td>
      <td class="ep-doc"><a href="#set-spend-cap">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Account Workspaces</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>workspaces</code></td>
      <td class="ep-doc"><a href="#list-account-workspaces">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Test Draft Catalog Connection</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>catalog-connections/<wbr>test</code></td>
      <td class="ep-doc"><a href="#test-draft-catalog-connection">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Catalog Kinds</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>catalog-kinds</code></td>
      <td class="ep-doc"><a href="#get-catalog-kinds">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Look up an address</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>domains/<wbr>lookup</code></td>
      <td class="ep-doc"><a href="#look-up-an-address">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Your domain status</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>domains/<wbr>me</code></td>
      <td class="ep-doc"><a href="#your-domain-status">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Join your organisation</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>domains/<wbr>self-join</code></td>
      <td class="ep-doc"><a href="#join-your-organisation">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Your pending invite</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>invitations/<wbr>me</code></td>
      <td class="ep-doc"><a href="#your-pending-invite">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List notifications</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>notifications</code></td>
      <td class="ep-doc"><a href="#list-notifications">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Mark all notifications read</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>read-all</code></td>
      <td class="ep-doc"><a href="#mark-all-notifications-read">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Dismiss a notification</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>{notification_id}/<wbr>dismiss</code></td>
      <td class="ep-doc"><a href="#dismiss-a-notification">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Mark a notification read</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>{notification_id}/<wbr>read</code></td>
      <td class="ep-doc"><a href="#mark-a-notification-read">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Create Workspace</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#create-workspace">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Catalog Binding</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code></td>
      <td class="ep-doc"><a href="#get-catalog-binding">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Put Catalog Binding</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code></td>
      <td class="ep-doc"><a href="#put-catalog-binding">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Delete Catalog Binding</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code></td>
      <td class="ep-doc"><a href="#delete-catalog-binding">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Firestore Collections</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>collections</code></td>
      <td class="ep-doc"><a href="#list-firestore-collections">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Sync Catalog Dataset List</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>sync</code></td>
      <td class="ep-doc"><a href="#sync-catalog-dataset-list">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Test Saved Catalog Connection</span><span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>test</code></td>
      <td class="ep-doc"><a href="#test-saved-catalog-connection">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Star Workspace</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>favourite</code></td>
      <td class="ep-doc"><a href="#star-workspace">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Unstar Workspace</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>favourite</code></td>
      <td class="ep-doc"><a href="#unstar-workspace">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Workspace Guard Properties</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>properties</code></td>
      <td class="ep-doc"><a href="#get-workspace-guard-properties">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Fieldnotes</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes</code></td>
      <td class="ep-doc"><a href="#list-fieldnotes">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Fieldnote</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#get-fieldnote">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Put Fieldnote</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#put-fieldnote">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Delete Fieldnote</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#delete-fieldnote">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Fieldnote History</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}/<wbr>history</code></td>
      <td class="ep-doc"><a href="#list-fieldnote-history">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Fieldnote Version</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}/<wbr>history/<wbr>{version}</code></td>
      <td class="ep-doc"><a href="#get-fieldnote-version">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">List Fieldnotes (old /notebooks path)</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks</code></td>
      <td class="ep-doc"><a href="#list-fieldnotes-old-notebooks-path">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Get Fieldnote (old /notebooks path)</span><span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#get-fieldnote-old-notebooks-path">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Put Fieldnote (old /notebooks path)</span><span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#put-fieldnote-old-notebooks-path">View</a></td>
    </tr>
    <tr>
      <td><span class="ep-name">Delete Fieldnote (old /notebooks path)</span><span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code></td>
      <td class="ep-doc"><a href="#delete-fieldnote-old-notebooks-path">View</a></td>
    </tr>
  </tbody>
</table>

## List Accounts

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts</code>

**Tags:** Accounts

List accounts the caller is an active member of.

Membership is exclusive (`find_existing_membership`), so this returns at
most one row in practice - still a list per the design doc's shape, not
collapsed to a single object.

### Responses

- **200** — Successful Response (`application/json` `array<object>`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Create Account

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts</code>

**Tags:** Accounts

Create a billing account. The caller becomes its first `billing_admin`, active at once.

**If an organisation manages your email domain**, you can't create an account of your own:

- If it lets people join without an invite and you have confirmed your address, you are **joined to its account** instead, as a `member`. The response is then **200** with that account, not 201.
- Otherwise the request is refused, with the codes below. `GET /v1/domains/me` says in advance which applies.

409 `Caller already belongs to a billing account` if you are already in one.

When the lock refuses something, the `detail` is `{"error": <code>, "message": <text>}`. It never names the account that holds the domain.

| Status | `error` | Meaning |
| --- | --- | --- |
| 409 | `domain_locked` | The domain is managed by an organisation and you need its invite. Carries `contact` if the organisation set one. |
| 409 | `conflicting_claims` | Your addresses are in domains managed by more than one organisation. Contact support. |
| 409 | `email_unusable` | No usable email address on your sign-in. |
| 504 | `claim_unavailable` | The lock could not be checked just now. Retry. |

### Request Body

- **Content-Type:** `application/json`
  Schema: `AccountCreateRequest`
  - **name** `string` [required]
  - **tax_id** `string | null` [optional]
  - **address** `object | null` [optional]

### Responses

- **201** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · AccountCreateRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "name": "",
  "tax_id": "",
  "address": {}
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Account

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code>

**Tags:** Accounts

Read. Only visible to active members of the account - an account's
name/tax_id/address are not public to any authenticated caller who
happens to know or guess an account id.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Update Account

**Request:** <span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code>

**Tags:** Accounts

Partial update: name, tax_id, address, member_min_age_ms. Only
billing_admins of the account may update it.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `AccountUpdateRequest`
  - **name** `string | null` [optional]
  - **tax_id** `string | null` [optional]
  - **address** `object | null` [optional]
  - **member_min_age_ms** `integer | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PATCH" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--patch">patch</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · AccountUpdateRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "name": "",
  "tax_id": "",
  "address": {},
  "member_min_age_ms": 0
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Delete Account

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}</code>

**Tags:** Accounts

Soft-delete: `status: deactivated`. Only billing_admins may call this.

409 if any workspace still references this account. On success, cascades
to delete every member subdocument - no "deactivated but still has
members" state should exist afterward.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List domains

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains</code>

**Tags:** Domains

The domains this billing account has claimed, with their status and policy.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role.

Returns `{"domains": [claim, ...], "count": n}`.

A domain claim has:

| Field | Meaning |
| --- | --- |
| `domain` | The claimed domain, lowercased. |
| `status` | `pending` (not verified), `verified`, `at_risk` (the record has gone missing; grace period running) or `revoked` (released, or lapsed). |
| `verified`, `verified_at`, `claimed_at`, `claimed_by` | When and by whom. |
| `record_name`, `record_value` | The DNS TXT record to publish: name `opteryx-domain-verification.<domain>`, value fixed for this account and domain. |
| `auto_join` | New people with a confirmed address in the domain join this account as members. Default `false`. |
| `default_role` | Always `member`. |
| `allow_subdomains` | Whether addresses in subdomains are covered too. Default `false`. |
| `default_workspaces` | Workspaces people who auto-join are granted read access to. |
| `guest_allowlist` | Addresses exempt from the lock, and never auto-joined. |
| `contact_hint` | An address shown to people told they need an invite, or `null`. |
| `last_checked_at`, `check_failures` | The daily DNS re-check. |
| `at_risk_since`, `grace_ends_at` | Set while `at_risk`: when the record went missing, and when the claim lapses if it stays missing. |
| `revoked_at`, `revoked_by` | Set when `revoked`. `revoked_by` is `system:domain-reverification` for a claim that lapsed. |

See [Managed email domains](https://docs.opteryx.app/docs/core-concepts/email-domains).

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Claim a domain

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains</code>

**Tags:** Domains

Claim an email domain for this billing account, and get the DNS TXT record that proves you own it.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role.

Body: `{"domain": "acme.com"}`. The domain is lowercased; a trailing dot or leading `*.` is dropped.

Returns **201** with the claim, `status: "pending"`. Publish `record_name` / `record_value` as a TXT record, then call **Verify a domain**. A pending claim changes nothing for anyone.

Claiming is idempotent: claiming a domain this account already holds returns the existing claim unchanged, whatever its status.

| Status | `detail` | When |
| --- | --- | --- |
| 400 | `'<domain>' is not a valid domain name` | Not a domain. |
| 400 | `<domain> is a public email provider and cannot be claimed by an account` | Gmail, Outlook, iCloud, Yahoo, Proton and similar. |
| 409 | `domain_held_by_another_account` | Another billing account holds it. An unverified claim elsewhere does not block you. |
| 504 | `dependent service unavailable: firestore` | Retry. |

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `DomainClaimRequest`
  - **domain** `string` [required]

### Responses

- **201** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · DomainClaimRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "domain": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Update a domain's policy

**Request:** <span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}</code>

**Tags:** Domains

Set what a verified domain enforces. Every field is optional; send only what you change.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role. The claim must be `verified` or `at_risk`; anything else is 409 `claim_not_verified`.

| Field | Type | Rules |
| --- | --- | --- |
| `auto_join` | boolean | People who sign in with a **confirmed** address in the domain may join this account as members (`POST /v1/domains/self-join`, or `POST /v1/accounts`). Paused automatically while the claim is `at_risk`. |
| `allow_subdomains` | boolean | Cover addresses in subdomains, such as `eu.acme.com`. A more specific claim on a subdomain takes precedence. |
| `default_role` | string | Only `member`. Promote people individually once they have joined. |
| `default_workspaces` | array of strings | Workspace names, at most 20. People who auto-join get read access to each. A workspace not billed to this account is skipped at join time. |
| `guest_allowlist` | array of strings | Exempt addresses, at most 500, each in the domain or a subdomain of it. They are not locked and never auto-joined. Addresses are normalised: lowercased, `+tags` removed. |
| `contact_hint` | string or null | An email address shown to people told they need an invite. `null` or `""` clears it. |

Returns **200** with the claim. A request that changes nothing writes nothing.

| Status | `error` | When |
| --- | --- | --- |
| 400 | `invalid_policy` | A field is invalid. The body names the `field` and says why, e.g. `at most 20 default workspaces`. Fields other than `contact_hint` cannot be `null`. |
| 404 | | `domain has not been claimed` |
| 409 | `claim_not_verified` | Verify the domain first. |
| 422 | | Wrong type, or a field that does not exist. |

### Path Parameters

- **account_id** `string` [path; required]
- **domain** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `DomainPolicyUpdate`
  - **auto_join** `boolean | null` [optional]
  - **default_role** `string | null` [optional]
  - **allow_subdomains** `boolean | null` [optional]
  - **default_workspaces** `array<string> | null` [optional]
  - **guest_allowlist** `array<string> | null` [optional]
  - **contact_hint** `string | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PATCH" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains/{domain}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--patch">patch</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains/{domain}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">domain<span>string · required</span></div>
        <input type="text" class="t-path" data-name="domain" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · DomainPolicyUpdate</span></div>
      <textarea class="t-body" spellcheck="false">{
  "auto_join": false,
  "default_role": "",
  "allow_subdomains": false,
  "default_workspaces": [],
  "guest_allowlist": [],
  "contact_hint": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Remove a domain

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}</code>

**Tags:** Domains

Remove a domain from this billing account. The lock lifts at once: people with an address in it can be added to other billing accounts again, and auto-join stops. Nobody is removed from this account.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role.

No body. A verified or at-risk claim is kept as `status: "revoked"` (shown as *Lapsed*), so its history stays readable; a pending claim is deleted. Removing a claim that is already revoked changes nothing - unless you pass **`?clear=true`**, which deletes it from the list.

Returns **200** `{"domain", "released": true, "revoked": <whether the claim is still kept>}`. To lock the domain again, verify it again - the DNS record is the same. A revoked claim verified again **brings its previous policy back (including `auto_join`)**; a cleared one starts fresh.

| Status | `detail` |
| --- | --- |
| 404 | `domain not found` |
| 503 | `contended` - retry. |

### Path Parameters

- **account_id** `string` [path; required]
- **domain** `string` [path; required]

### Query Parameters

- **clear** `boolean` [query; optional]
  Clear a lapsed (revoked) domain from the list.
  Default: `false`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains/{domain}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains/{domain}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">domain<span>string · required</span></div>
        <input type="text" class="t-path" data-name="domain" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">clear<span>boolean · optional</span></div>
        <input type="text" class="t-query" data-name="clear" value="false" placeholder="boolean">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List affected people

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>affected</code>

**Tags:** Domains

People who belong to **other** billing accounts and have an address this verified domain covers. Verifying a domain does not move them; this is the list to decide from.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role. The claim must be `verified` or `at_risk` (409 `claim_not_verified` otherwise).

Returns `{"count": n, "users": [...]}`. Each entry has `identity`, `email`, the `account_id` and `account_name` they are in, their `role` and `status` there, `added_at`, and:

| Field | Meaning |
| --- | --- |
| `grandfathered` | You have chosen to leave them where they are. |
| `migratable` | Whether they can be moved to this account now. |
| `blockers` | Why not: `email_not_confirmed` (the address is not proven theirs), `sole_billing_admin` (their account would be left with no billing admin), `service_account_contact` (they are the contact for a service account there). |
| `leaves_account_empty`, `account_workspaces` | Moving them would leave their account with nobody in it, and these workspaces with nobody to manage them. |

Exempt addresses (`guest_allowlist`) and service accounts are not listed.

### Path Parameters

- **account_id** `string` [path; required]
- **domain** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains/{domain}/affected" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains/{domain}/affected</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">domain<span>string · required</span></div>
        <input type="text" class="t-path" data-name="domain" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Move or leave an affected person

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>affected/<wbr>{identity}</code>

**Tags:** Domains

Decide what happens to one person from **List affected people**.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role.

Body: `{"action": "migrate"}` or `{"action": "grandfather"}`.

- **`migrate`** moves them: they leave their current billing account and join this one as a `member`, with read access to the domain's default workspaces. Their grants on the old account's workspaces are not touched. Returns `{"identity", "action", "from_account_id", "to_account_id", "workspaces"}`.
- **`grandfather`** leaves them where they are, and marks them as decided.

| Status | `error` / `detail` | When |
| --- | --- | --- |
| 400 | `invalid_role` | `role`, if sent, must be `member`. |
| 404 | `not an affected user of this claim` | |
| 409 | `not_migratable` | Carries the `blockers` to resolve first. |
| 409 | `already a member of this account` | |
| 409 | `their membership changed while this was being decided; reload and try again` | |
| 503 | `contended` | Retry. |

### Path Parameters

- **account_id** `string` [path; required]
- **domain** `string` [path; required]
- **identity** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `AffectedAction`
  - **action** `string` [required]
    Allowed values: `grandfather`, `migrate`
  - **role** `string` [optional]
    Default: `member`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains/{domain}/affected/{identity}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains/{domain}/affected/{identity}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">domain<span>string · required</span></div>
        <input type="text" class="t-path" data-name="domain" placeholder="string">
        <div class="t-pname">identity<span>string · required</span></div>
        <input type="text" class="t-path" data-name="identity" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · AffectedAction</span></div>
      <textarea class="t-body" spellcheck="false">{
  "action": "",
  "role": "member"
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Verify a domain

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>domains/<wbr>{domain}/<wbr>verify</code>

**Tags:** Domains

Look up the domain's TXT record and, if it matches, verify the claim. From then on, people with an address in the domain can only be added to this billing account.

Requires a **billing admin** of the account. Anyone else gets 404 `account not found` if they are not an active member, or 403 if they are a member without the role.

No body. The lookup is of `opteryx-domain-verification.<domain>`, and any one TXT string there must equal `record_value` exactly. Other records at that name are ignored.

Returns **200** with the claim. On a first verification it also carries `affected_users`: `{"count": n, "sample": [{"identity", "email"}, ...]}` (at most five), the people with an address in the domain who already belong to other billing accounts - see **List affected people**. Verifying a claim that is already verified returns it unchanged, with no lookup.

On an `at_risk` claim this is how you recover it: if the record is back, the claim returns to `verified`, its grace period ends, and auto-join resumes. A `revoked` claim can be verified again from scratch.

A lookup that failed and a record that is missing are different errors, on purpose: the first means wait and retry, the second means go and publish the record. Both carry `record_name` and `record_value`.

| Status | `error` | When |
| --- | --- | --- |
| 400 | `dns_lookup_failed` | The lookup itself failed. If you have just published the record, DNS may not have propagated yet. |
| 400 | `record_not_found` | The lookup worked, but no TXT record matched - including when there is no record at the name at all. `records_found` says how many TXT records were there. |
| 404 | | `domain has not been claimed` |
| 409 | `domain_held_by_another_account` | Another account verified it first. |
| 503 | `contended` | Another request was changing this domain at the same moment. Retry. |
| 504 | | Retry. |

### Path Parameters

- **account_id** `string` [path; required]
- **domain** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/domains/{domain}/verify" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/domains/{domain}/verify</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">domain<span>string · required</span></div>
        <input type="text" class="t-path" data-name="domain" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Idp Policy

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code>

**Tags:** IDP Policy

> **Not enforced yet.** Opteryx stores this policy but does not apply it when people sign in, so setting one restricts nobody. Do not rely on it as a security control. The description below is how it is intended to work.

Read the account's sign-in requirements.

Any active member may read: knowing the rules you must satisfy to sign in
is not privileged, and hiding them from members only produces support
tickets. Changing them is billing_admin-only.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/idp-policy" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/idp-policy</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Put Idp Policy

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code>

**Tags:** IDP Policy

> **Not enforced yet.** Opteryx stores this policy but does not apply it when people sign in, so setting one restricts nobody. Do not rely on it as a security control. The description below is how it is intended to work.

Replace the account's sign-in requirements.

Whole-document replace, not a patch: a policy that refuses sign-ins should
be read in full at the point of change, not assembled from a diff against
something the operator may not have looked at.

`version` is bumped on every write. A refresh session issued under a lower
version is refused at mint and sent back through interactive sign-in, so
tightening a policy cannot be outlived by sessions that predate it.

### Path Parameters

- **account_id** `string` [path; required]

### Query Parameters

- **force** `boolean` [query; optional]
  Proceed even if this would deny your own sign-in
  Default: `false`

### Request Body

- **Content-Type:** `application/json`
  Schema: `IdpPolicyRequest`
  - **enforced** `boolean` [optional]
    Default: `false`
  - **providers** `array<string>` [optional]
  - **microsoft** `MicrosoftPolicy` [optional]
  - **google** `GooglePolicy` [optional]
  - **allow_password_auth** `boolean` [optional]
    Default: `true`
  - **machine_credentials** `MachineCredentialsPolicy` [optional]
  - **require_mfa** `boolean` [optional]
    Default: `false`
  - **max_auth_age_hours** `integer | null` [optional]
  - **max_session_hours** `integer | null` [optional]
  - **email_domains** `array<string>` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/idp-policy" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/idp-policy</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">force<span>boolean · optional</span></div>
        <input type="text" class="t-query" data-name="force" value="false" placeholder="boolean">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · IdpPolicyRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "enforced": false,
  "providers": [],
  "microsoft": {},
  "google": {},
  "allow_password_auth": true,
  "machine_credentials": {},
  "require_mfa": false,
  "max_auth_age_hours": 0,
  "max_session_hours": 0,
  "email_domains": []
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Delete Idp Policy

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy</code>

**Tags:** IDP Policy

> **Not enforced yet.** Opteryx stores this policy but does not apply it when people sign in, so setting one restricts nobody. Do not rely on it as a security control. The description below is how it is intended to work.

Remove the account's sign-in requirements entirely.

Deliberately unguarded, unlike the write path: removing a restriction can
only widen who may sign in, so it cannot lock anybody out. It still needs
a fresh interactive session, because turning the control *off* is exactly
what an attacker holding a stale machine credential would want to do.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/idp-policy" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/idp-policy</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Denials

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy/<wbr>denials</code>

**Tags:** IDP Policy

> **Not enforced yet.** Opteryx stores this policy but does not apply it when people sign in, so setting one restricts nobody. Do not rely on it as a security control. The description below is how it is intended to work.

Recent sign-ins this account's policy refused.

Without this, a customer's admin cannot answer "why can't Bob sign in" and
every denial becomes a support request that needs someone to read our
logs. It is the endpoint most likely to be dropped for time and the one
that most determines whether the feature is operable.

Denials are emitted to the audit stream by authenticate.opteryx at mint
(`app/idp_policy.py::audit_decision`); this reads them back from the
account's `idp_denials` subcollection, which the log pipeline populates.
Returns an empty list rather than 404 when nothing has been recorded - "no
denials" is the normal, healthy state and must not read as an error.

### Path Parameters

- **account_id** `string` [path; required]

### Query Parameters

- **limit** `integer` [query; optional]
  Default: `50`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/idp-policy/denials" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/idp-policy/denials</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">limit<span>integer · optional</span></div>
        <input type="text" class="t-query" data-name="limit" value="50" placeholder="integer">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Preview Idp Policy

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>idp-policy/<wbr>preview</code>

**Tags:** IDP Policy

> **Not enforced yet.** Opteryx stores this policy but does not apply it when people sign in, so setting one restricts nobody. Do not rely on it as a security control. The description below is how it is intended to work.

Report who a candidate policy would admit, writing nothing.

This is what makes enabling a policy something other than a blind
lockout - an admin needs to see the three contractors who sign in with
Google *before* they hear about it from a support ticket. The UI calls
this on every change and blocks the save button on its result.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `IdpPolicyRequest`
  - **enforced** `boolean` [optional]
    Default: `false`
  - **providers** `array<string>` [optional]
  - **microsoft** `MicrosoftPolicy` [optional]
  - **google** `GooglePolicy` [optional]
  - **allow_password_auth** `boolean` [optional]
    Default: `true`
  - **machine_credentials** `MachineCredentialsPolicy` [optional]
  - **require_mfa** `boolean` [optional]
    Default: `false`
  - **max_auth_age_hours** `integer | null` [optional]
  - **max_session_hours** `integer | null` [optional]
  - **email_domains** `array<string>` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/idp-policy/preview" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/idp-policy/preview</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · IdpPolicyRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "enforced": false,
  "providers": [],
  "microsoft": {},
  "google": {},
  "allow_password_auth": true,
  "machine_credentials": {},
  "require_mfa": false,
  "max_auth_age_hours": 0,
  "max_session_hours": 0,
  "email_domains": []
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Invoices

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>invoices</code>

**Tags:** Invoices

Every invoice, newest first, without the per-day detail.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `array<object>`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/invoices" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/invoices</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Invoice

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>invoices/<wbr>{period}</code>

**Tags:** Invoices

One invoice with its per-day lines: the inputs to every charge on it.

### Path Parameters

- **account_id** `string` [path; required]
- **period** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/invoices/{period}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/invoices/{period}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">period<span>string · required</span></div>
        <input type="text" class="t-path" data-name="period" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Start Leaving

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>leaving</code>

**Tags:** Accounts

Mark the account as leaving. Only billing_admins may call this.

For 30 days, exporting the account's own tables is free, and no unpaid invoice,
spending cap or daily allowance stops it. Storage and other queries are charged
as normal. Nothing is deleted or closed. 409 if it was already used in the last year.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/leaving" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/leaving</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Cancel Leaving

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>leaving</code>

**Tags:** Accounts

Stop leaving. Exports are charged and limited as normal again.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/leaving" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/leaving</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Members

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members</code>

**Tags:** Members

List members. Any active member of the account may list.

Expired pending rows (`now > invite_expires_at`) are filtered out of the
response and lazily deleted from Firestore when encountered - no
separate sweep job, per api-v2.md.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `array<object>`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/members" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/members</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Invite Member

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members</code>

**Tags:** Members

Invite someone to this billing account. Billing admins only.

409 if they already belong to, or have a pending invite on, another billing account. Re-inviting someone still pending on this account restarts their 7-day window.

The invitee is emailed, and notified in Studio (an `action` notification opening Billing, which expires with the invite and is dismissed when it is accepted, declined or withdrawn). They see it with `GET /v1/invitations/me`.

**If the invitee's email domain is managed by another organisation**, they can only be added to that organisation's billing account, and the invite is refused with 409 `domain_locked` - no email is sent. Their organisation's administrators must invite them. The refusal never names that organisation. `GET /v1/domains/lookup` checks an address before inviting.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `InviteMemberRequest`
  - **identity** `string` [required]
  - **email** `string` [required]
  - **role** `string` [required]

### Responses

- **201** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/members" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/members</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · InviteMemberRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "identity": "",
  "email": "",
  "role": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Update Member Role

**Request:** <span class="ep-verb ep-verb--patch">patch</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}</code>

**Tags:** Members

`{role: "billing_admin"|"member"}`. Only billing_admins may change roles.

### Path Parameters

- **account_id** `string` [path; required]
- **identity** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `UpdateMemberRoleRequest`
  - **role** `string` [required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PATCH" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/members/{identity}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--patch">patch</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/members/{identity}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">identity<span>string · required</span></div>
        <input type="text" class="t-path" data-name="identity" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · UpdateMemberRoleRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "role": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Remove Member

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}</code>

**Tags:** Members

Remove a member (also how an unaccepted invite gets withdrawn).

Only billing_admins may remove *other* members. Self-removal (an
identity removing itself, i.e. leaving the account) is allowed without
the billing_admin check - api-v2.md is silent on this specifically, but
it's a low-risk, clearly-reasonable capability (a member/admin should
always be able to leave their own account).

### Path Parameters

- **account_id** `string` [path; required]
- **identity** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/members/{identity}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/members/{identity}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">identity<span>string · required</span></div>
        <input type="text" class="t-path" data-name="identity" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Accept Invite

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>members/<wbr>{identity}/<wbr>accept</code>

**Tags:** Members

Accept your pending invite to this billing account.

**If your email domain is managed by a different organisation**, accepting is refused with 409 `domain_locked`: your addresses tie you to that organisation's billing account.

### Path Parameters

- **account_id** `string` [path; required]
- **identity** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/members/{identity}/accept" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/members/{identity}/accept</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">identity<span>string · required</span></div>
        <input type="text" class="t-path" data-name="identity" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Payment Method

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code>

**Tags:** Payment Methods

The attached card, or `null` - having none is the normal free-plan state, not an error.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object | null`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/payment-methods" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/payment-methods</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Attach Payment Method

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code>

**Tags:** Payment Methods

Record a card confirmed through a SetupIntent, replacing any previous card.

The card must already be attached to this account's Stripe Customer, which
confirming the SetupIntent does. A PaymentMethod that is not is refused: it
carries no consent to be charged later, and the first invoice would fail.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `AttachPaymentMethodRequest`
  - **stripe_payment_method_id** `string` [required]
  - **brand** `string | null` [optional]
  - **last4** `string | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/payment-methods" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/payment-methods</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · AttachPaymentMethodRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "stripe_payment_method_id": "",
  "brand": "",
  "last4": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Detach Payment Method

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>payment-methods</code>

**Tags:** Payment Methods

Remove the card. Idempotent.

Usage already incurred while the card was on file is still invoiced at the
end of the month; with no card that invoice fails and the account goes past
due like any other failed payment.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **204** — Successful Response
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/payment-methods" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/payment-methods</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Service Accounts

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts</code>

**Tags:** Service Accounts

List the service accounts this billing account holds, and the quota.

Any active member may list. The quota rides along so a caller does not
have to know the plan table to render "3 of 5 used", and cannot drift from
what the add route actually enforces.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/service-accounts" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/service-accounts</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Add Service Account

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts</code>

**Tags:** Service Accounts

Claim a service account seat on this billing account.

Any active member may add one, not only a billing_admin. It consumes
quota, which is a billing-relevant act - but it is also the ordinary way a
developer gives a CI job an identity, and routing every one of those
through a billing admin would make the feature unusable on exactly the
team accounts that pay for it. The row records who did it.

402, not 403, when the plan has no room: the caller is permitted, the plan
is what is refusing, and the difference is the whole point of the feature
being an unlock.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `AddServiceAccountRequest`
  - **identity** `string` [required]

### Responses

- **201** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/service-accounts" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/service-accounts</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · AddServiceAccountRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "identity": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Remove Service Account

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>service-accounts/<wbr>{identity}</code>

**Tags:** Service Accounts

Release a service account's seat.

Called by authenticate.opteryx when the service account is deleted, and by
hand to detach one. Deliberately idempotent-ish: a missing row is a 404,
but removing a row for an identity that no longer exists elsewhere is
fine - this route does not go looking.

Any active member may remove one, matching who may add. Note this is NOT
reachable by the service account itself: `_require_active_member` refuses
a service_account row, so a machine identity cannot detach itself from the
bill it runs up.

### Path Parameters

- **account_id** `string` [path; required]
- **identity** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/service-accounts/{identity}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/service-accounts/{identity}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
        <div class="t-pname">identity<span>string · required</span></div>
        <input type="text" class="t-path" data-name="identity" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Create Setup Intent

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>setup-intents</code>

**Tags:** Payment Methods

Start saving a card: a SetupIntent for the browser to confirm with Stripe.js.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **201** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/setup-intents" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/setup-intents</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Spend

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>spend</code>

**Tags:** Invoices

This month's billed spend against the cap, as of the last hourly check.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/spend" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/spend</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Set Spend Cap

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>spend-cap</code>

**Tags:** Invoices

Set, change or remove the monthly spending cap. Billing admins only.

Takes effect against the spend already recorded this month: lowering the cap
below it stops queries straight away, raising it above resumes them, and any
alert the new cap puts back out of reach will be sent again.

### Path Parameters

- **account_id** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `SpendCapRequest`
  - **spend_cap** `integer | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/spend-cap" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/spend-cap</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · SpendCapRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "spend_cap": 0
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Account Workspaces

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>accounts/<wbr>{account_id}/<wbr>workspaces</code>

**Tags:** Workspaces

Manage-workspaces listing. Caller must be an active member of the
account (any role).

Driven by the billing index in the catalogs database - one collection-group
query for the names (`workspaces_billed_to_account`), then that database's
`$properties` doc per workspace for lock state, the two protection guards
and the catalog binding. One database, where it used to be two: the names
came from this service's own `workspaces/{name}` records, which nothing
kept in step with the workspaces themselves.

`drop_workspace` deletes the index with the workspace, so a dropped one is
not in the query's answer. The empty-properties skip below is kept for the
window between those two deletes, and for an index a backfill wrote for a
namespace that has since gone: a listing must not name a workspace that no
longer exists, whatever the index says.

Rows carry `name` and `billing_account` and nothing else from the billing
side. `members` is gone deliberately: the array it came from was written
once at creation and never updated, so it was the membership as it stood
the day the workspace was made. Who can reach a workspace is the grants'
answer (`GET /v1/access`, `information_schema.grants`), not a listing's.

### Path Parameters

- **account_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `array<object>`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/accounts/{account_id}/workspaces" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/accounts/{account_id}/workspaces</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">account_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="account_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Test Draft Catalog Connection

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>catalog-connections/<wbr>test</code>

**Tags:** Workspace Catalog

Test a catalog that no workspace uses yet.

The primary test, because the catalog choice is permanent: a wrong address
or an unusable credential has to surface while it can still be corrected,
not at the first query against a workspace that can only be thrown away.

`ok: false` is a 200. The request succeeded; the CATALOG failed, and
squeezing that into an HTTP status makes the caller guess whether a 401
came from us or from them.

### Request Body

- **Content-Type:** `application/json`
  Schema: `CatalogTestRequest`
  - **kind** `string` [required]
  - **config** `object` [optional]
    Default: `{}`
  - **auth** `CatalogAuthRequest` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/catalog-connections/test" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/catalog-connections/test</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · CatalogTestRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "kind": "",
  "config": {},
  "auth": {}
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Catalog Kinds

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>catalog-kinds</code>

The kind descriptor and this deployment's capabilities.

Cached privately for five minutes with an ETag over the body: it is
per-deployment static, a create form fetches it before it can render, and
a capability that flips does so on a deploy, not mid-session.

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/catalog-kinds" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/catalog-kinds</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Look up an address

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>domains/<wbr>lookup</code>

**Tags:** Domains

Whether an email address is in a domain an organisation manages - for sign-up and invite forms to say so before a request is refused.

Query: `email` (at most 254 characters). Returns booleans only, never the holding account:

| Field | Meaning |
| --- | --- |
| `locked` | The address can only be added to the organisation's billing account. |
| `auto_join` | Its holder would let the person join without an invite right now. |
| `same_account` | The organisation's billing account is your own. |

An exempt address is reported as not locked.

| Status | `detail` |
| --- | --- |
| 400 | `not an email address` |
| 429 | `too many lookups; try again shortly` - about 30 a minute per caller (counted per server), with `Retry-After`. |
| 504 | `claim_unavailable` - retry. |

### Query Parameters

- **email** `string` [query; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/domains/lookup" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/domains/lookup</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">email<span>string · required</span></div>
        <input type="text" class="t-query" data-name="email" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Your domain status

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>domains/<wbr>me</code>

**Tags:** Domains

Where the caller stands with their email domain, so an app can say it before anything is refused. About the caller's own addresses only; it never names the account that holds the domain.

Returns `{"state", "domain", "email", "contact", "member", "same_account"}`:

| `state` | Meaning |
| --- | --- |
| `unmanaged` | No organisation manages your domain, or your address is exempt. |
| `joinable` | You can join now: `POST /v1/domains/self-join`. |
| `confirm_email` | You could join once `email` - one of your own unconfirmed addresses in the domain - is confirmed. |
| `invite_only` | Managed, but you need an invite (auto-join is off, or paused while the claim is at risk). |
| `conflicting_claims` | Your addresses are in domains managed by more than one organisation. |
| `email_unusable` | No usable email address on record. |

`domain` is the managed domain; `contact` the address the organisation gave for questions, if any; `member` whether you already belong to a billing account; `same_account` whether that is the one managing your domain.

504 `claim_unavailable` if it could not be checked just now.

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/domains/me" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/domains/me</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Join your organisation

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>domains/<wbr>self-join</code>

**Tags:** Domains

Join the billing account that manages your email domain, if it allows people to join without an invite. Acts on the caller's own token; no body.

You can join when the domain's claim is verified (not at risk), the organisation has turned on `auto_join`, you have **confirmed** an address in the domain, and you don't already belong to a billing account. You join as a `member`, with read access to the domain's default workspaces.

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"account_id", "role", "workspaces"}` | Joined. |
| 204 | | No organisation manages your domain, or your address is exempt. |
| 403 | `email_not_confirmed` | Confirm your address first (register.opteryx `POST /v1/confirm-email/me`). |
| 409 | `domain_locked` | Managed, but the organisation adds people by invite only. |
| 409 | `already has an active or pending membership on a billing account` | Self-join never moves anyone. |

When the lock refuses something, the `detail` is `{"error": <code>, "message": <text>}`. It never names the account that holds the domain.

| Status | `error` | Meaning |
| --- | --- | --- |
| 409 | `domain_locked` | The domain is managed by an organisation and you need its invite. Carries `contact` if the organisation set one. |
| 409 | `conflicting_claims` | Your addresses are in domains managed by more than one organisation. Contact support. |
| 409 | `email_unusable` | No usable email address on your sign-in. |
| 504 | `claim_unavailable` | The lock could not be checked just now. Retry. |

`GET /v1/domains/me` says in advance which of these applies.

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/domains/self-join" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/domains/self-join</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Your pending invite

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>invitations/<wbr>me</code>

**Tags:** Members

Your pending invite to a billing account, if you have one. Always **200**.

`{"invitation": null}` when there is none. Otherwise:

| Field | |
|---|---|
| `identity` | You - the `{identity}` in the accept and decline paths. |
| `account_id`, `account_name` | The billing account inviting you. |
| `role` | `member` or `billing_admin`. |
| `invited_by` | Who sent it. |
| `expires_at`, `expired` | Invites last 7 days. An expired invite still counts as your membership until you decline it. |
| `blocked` | `null`, or why accepting would be refused - `{"error": "domain_locked", "message", "contact"}` when your email domain is managed by a different organisation. Decline it instead. |

Accept with `POST /v1/accounts/{account_id}/members/{your identity}/accept`; decline with `DELETE /v1/accounts/{account_id}/members/{your identity}`. While an invite is pending you can't create a billing account or join your organisation's.

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/invitations/me" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/invitations/me</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List notifications

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>notifications</code>

**Tags:** Notifications

The caller's own notification feed, newest first, with the unread count.

### Query Parameters

- **limit** `integer` [query; optional]
  Default: `50`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/notifications" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/notifications</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">limit<span>integer · optional</span></div>
        <input type="text" class="t-query" data-name="limit" value="50" placeholder="integer">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Mark all notifications read

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>read-all</code>

**Tags:** Notifications

Marks every unread notification in the caller's feed as read.

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/notifications/read-all" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/notifications/read-all</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Dismiss a notification

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>{notification_id}/<wbr>dismiss</code>

**Tags:** Notifications

Removes one of the caller's own notifications from the feed.

### Path Parameters

- **notification_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/notifications/{notification_id}/dismiss" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/notifications/{notification_id}/dismiss</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">notification_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="notification_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Mark a notification read

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>notifications/<wbr>{notification_id}/<wbr>read</code>

**Tags:** Notifications

Marks one of the caller's own notifications as read.

### Path Parameters

- **notification_id** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/notifications/{notification_id}/read" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/notifications/{notification_id}/read</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">notification_id<span>string · required</span></div>
        <input type="text" class="t-path" data-name="notification_id" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Create Workspace

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}</code>

**Tags:** Workspaces

Idempotent create. Caller must be an active `billing_admin` on
`body.billing_account`.

A workspace exists in THREE places, and all three are written here, in a
deliberate order:

  1. `catalogs/{name}/$properties` - the catalog namespace, stamped with
     `billing-account-id`. This is what `opteryx_catalog` means by a
     workspace; without it every `CREATE TABLE` in the workspace fails
     with `WorkspaceNotFound` no matter what the other two say.
  2. `workspaces/{name}` in this service's own database - billing_account
     and members.
  3. The genesis access grants, bootstrapped in-process via
     `_bootstrap_genesis_policies` (this was an HTTP call to
     policy.opteryx before that service merged into this one).

ORDERING. (3) is a one-way door: this service cannot revoke a grant it
caused, genesis refuses a self-revoke, and it answers 409 for the rest of
time once any policy exists on the name. (1) and (2) are local documents
this service can re-read and overwrite. So both reversible writes run
first and the irreversible one runs last, and a failure anywhere leaves a
state a retry can recognize and finish.

(1) comes first because it is also the claim record. It is the one document
that says *which billing account holds this name*, it is where
`scripts/reserve_workspace_names.py` records a hold, and it is durable
before either of the other writes - so a retry after a crash at any point
can tell "my own half-finished attempt" from "someone else's name", which
is exactly what the code could not do before (a genesis timeout
stranded a workspace name permanently, because nothing durable recorded the
claim until after genesis had already committed).

Failure modes, all recoverable by re-issuing the same PUT:
  - (1) fails: 504, nothing else written, name still free.
  - (2) fails: the namespace is claimed by this billing account and no
    grants exist. A retry adopts it; another account's PUT is refused.
  - (3) fails: the workspace is visible in the account listing and can be
    deleted, and a retry re-attempts genesis - a 409 then means the
    earlier attempt's grants already landed, which is success. This is the
    trade being made: a workspace briefly without grants, rather
    than a name permanently without recourse. It carries no charge
    (billing is metered off usage events, and an empty workspace produces
    none).

Idempotency: if `workspaces/{name}` already exists with the *same*
`billing_account`/`members` as requested, this is treated as a retry and
the existing doc is returned rather than erroring. If the doc exists with
*different* `billing_account`/`members`, that's a real name conflict: 409,
no genesis bootstrap attempted.

### Path Parameters

- **name** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `WorkspaceCreateRequest`
  - **billing_account** `string` [required]
  - **members** `array<WorkspaceMemberGrant>` [required]
  - **catalog** `CatalogBindingRequest | null` [optional]
  - **template** `string | null` [optional]
  - **template_version** `integer | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · WorkspaceCreateRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "billing_account": "",
  "members": [],
  "catalog": {},
  "template": "",
  "template_version": 0
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Catalog Binding

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code>

**Tags:** Workspace Catalog

The workspace's binding, ciphertext redacted; kind "native" if unbound.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Put Catalog Binding

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code>

**Tags:** Workspace Catalog

Create or replace the workspace's binding. See the module docstring
for the precondition order and the secret-handling contract.

### Path Parameters

- **name** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `CatalogBindingRequest`
  - **kind** `string` [required]
  - **config** `object` [optional]
    Default: `{}`
  - **auth** `CatalogAuthRequest` [optional]
  - **preserve_sql_case** `boolean` [optional]
    Default: `false`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · CatalogBindingRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "kind": "",
  "config": {},
  "auth": {},
  "preserve_sql_case": false
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Delete Catalog Binding

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog</code>

**Tags:** Workspace Catalog

Remove the binding, reverting the workspace to the native catalog.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Firestore Collections

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>collections</code>

**Tags:** Workspace Catalog

Test UNSAVED settings for a Firestore-bound workspace and list its collections.

What the editor's collection picker is filled from, and its Test button: the
result is the 2.4 object plus `collections`, every top-level collection id
in the database the body names, unfiltered.

Owner-only, and only on a workspace already bound to Firestore, because of
what ambient means here: control's own identity listing a project the
caller names. On the open draft route that would hand every account member
the collection names of every database control can read, ours included.
Here it is held by someone who could already point this workspace at that
project and query it, so it grants nothing new.

The credential: a secret in the body is used for this one probe and never
stored. A stored-mode body with NO secret uses the saved one - an edit that
is only changing the project or the collections must not need the key
pasted again just to see the list.

### Path Parameters

- **name** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `CatalogTestRequest`
  - **kind** `string` [required]
  - **config** `object` [optional]
    Default: `{}`
  - **auth** `CatalogAuthRequest` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog/collections" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog/collections</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · CatalogTestRequest</span></div>
      <textarea class="t-body" spellcheck="false">{
  "kind": "",
  "config": {},
  "auth": {}
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Sync Catalog Dataset List

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>sync</code>

**Tags:** Workspace Catalog

Re-list the workspace's external catalog into stub dataset documents.

Owner-or-admin, not owner-only: the request carries nothing, so an admin
can refresh and diagnose a listing without being able to change where the
workspace's data comes from. See the module docstring for the tiering rule
and for why nothing may call this on a user's behalf.

Order matters. Every external round trip happens before the first write,
so an unreachable catalog leaves the stored listing exactly as it was and
the 502/504 can say so without hedging.

What it costs the customer's catalog: one `list_tables` per namespace,
then one table load per TABLE for its schema, then a manifest read per
table for row counts and column bounds. That is a great deal more than
the name-only listing this started as, and it is the reason the
user-initiated-only rule is not a preference. Schema is there because
odata's `$metadata` emits nothing for a dataset with no resolvable
columns - a name-only stub was visible in the service document and
invisible to Excel and Power BI.

### Path Parameters

- **name** `string` [path; required]

### Query Parameters

- **analyze** `boolean` [query; optional]
  Default: `false`

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog/sync" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog/sync</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Query parameters</div>
      <div class="t-params">
        <div class="t-pname">analyze<span>boolean · optional</span></div>
        <input type="text" class="t-query" data-name="analyze" value="false" placeholder="boolean">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Test Saved Catalog Connection

**Request:** <span class="ep-verb ep-verb--post">post</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>catalog/<wbr>test</code>

**Tags:** Workspace Catalog

Test the binding this workspace already has. Body is ignored.

Owner-or-admin: the request carries nothing, and diagnosing a workspace is
not the same authority as changing one. A stored credential is decrypted
for the probe and never leaves this process.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="POST" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/catalog/test" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--post">post</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/catalog/test</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Star Workspace

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>favourite</code>

**Tags:** Favourites

Star `name` for the caller. Idempotent: starring twice is one star.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **204** — Successful Response
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/favourite" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/favourite</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Unstar Workspace

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>favourite</code>

**Tags:** Favourites

Unstar `name` for the caller. Idempotent: unstarring something never
starred is still "not starred", and is 204.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **204** — Successful Response
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/favourite" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/favourite</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Workspace Guard Properties

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{name}/<wbr>properties</code>

**Tags:** Workspaces

The workspace's guard flags, for ANY workspace the caller owns.

The account listing above answers the same question, but only for
workspaces registered with a billing account - it is driven by
`where("billing_account", "==", ...)`, so a workspace that predates
billing.opteryx or was created any other way is simply absent from it.
That left the UI unable to read its own setting back for those, which is
not a state a protection control can be in: a switch that cannot report
what it is set to is a switch nobody can trust.

So this is keyed by workspace and nothing else. Authorization comes from
the access policies (`_check_workspace_access`, owner/admin on the
workspace itself), NOT from billing-account membership - the same reason
the route exists at all, since an unregistered workspace has no billing
account to be a member of. The catalog handle is built by name, which
needs no billing row either.

Returns the same resolved booleans as the listing, so a caller can use
either source without knowing which one answered.

### Path Parameters

- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{name}/properties" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{name}/properties</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Fieldnotes

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes</code>

**Tags:** Fieldnotes

The fieldnotes in `workspace`, by name. No definitions.

### Path Parameters

- **workspace** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Fieldnote

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code>

**Tags:** Fieldnotes

One fieldnote's definition.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes/{name}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Put Fieldnote

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code>

**Tags:** Fieldnotes

Create or replace a fieldnote.

With `base_version` (the `version` it was read as), a 409 if it has
changed since. What a save replaces is kept: see its history.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `FieldnoteBody`
  - **document** `object` [required]
  - **base_version** `string | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · FieldnoteBody</span></div>
      <textarea class="t-body" spellcheck="false">{
  "document": {},
  "base_version": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Delete Fieldnote

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}</code>

**Tags:** Fieldnotes

Delete a fieldnote. Idempotent.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **204** — Successful Response
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Fieldnote History

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}/<wbr>history</code>

**Tags:** Fieldnotes

The versions of a fieldnote that later saves replaced, newest first.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes/{name}/history" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes/{name}/history</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Fieldnote Version

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>fieldnotes/<wbr>{name}/<wbr>history/<wbr>{version}</code>

**Tags:** Fieldnotes

One earlier version's definition. Save it again to go back to it.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]
- **version** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/fieldnotes/{name}/history/{version}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/fieldnotes/{name}/history/{version}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
        <div class="t-pname">version<span>string · required</span></div>
        <input type="text" class="t-path" data-name="version" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## List Fieldnotes (old /notebooks path)

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks</code>

**Tags:** Fieldnotes

Deprecated: use `GET /v1/workspaces/{workspace}/fieldnotes`.

The same listing under its old key, `notebooks`.

### Path Parameters

- **workspace** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/notebooks" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/notebooks</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Get Fieldnote (old /notebooks path)

**Request:** <span class="ep-verb ep-verb--get">get</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code>

**Tags:** Fieldnotes

One fieldnote's definition.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="GET" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/notebooks/{name}" data-auth-docs="/docs/reference/api/authentication-api">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--get">get</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/notebooks/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Put Fieldnote (old /notebooks path)

**Request:** <span class="ep-verb ep-verb--put">put</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code>

**Tags:** Fieldnotes

Create or replace a fieldnote.

With `base_version` (the `version` it was read as), a 409 if it has
changed since. What a save replaces is kept: see its history.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Request Body

- **Content-Type:** `application/json`
  Schema: `FieldnoteBody`
  - **document** `object` [required]
  - **base_version** `string | null` [optional]

### Responses

- **200** — Successful Response (`application/json` `object`)
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="PUT" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/notebooks/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--put">put</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/notebooks/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-field">
      <div class="t-label">Request body <span class="t-opt">application/json · FieldnoteBody</span></div>
      <textarea class="t-body" spellcheck="false">{
  "document": {},
  "base_version": ""
}</textarea>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>

## Delete Fieldnote (old /notebooks path)

**Request:** <span class="ep-verb ep-verb--delete">delete</span><code>/<wbr>v1/<wbr>workspaces/<wbr>{workspace}/<wbr>notebooks/<wbr>{name}</code>

**Tags:** Fieldnotes

Delete a fieldnote. Idempotent.

### Path Parameters

- **workspace** `string` [path; required]
- **name** `string` [path; required]

### Responses

- **204** — Successful Response
- **422** — Validation Error (`application/json` `HTTPValidationError`)

### Try it live

<details class="api-tryit" data-method="DELETE" data-base="https://control.opteryx.app" data-path="/v1/workspaces/{workspace}/notebooks/{name}" data-auth-docs="/docs/reference/api/authentication-api" data-destructive="1">
  <summary class="api-tryit__bar">
    <span class="t-verb t-verb--delete">delete</span>
    <span class="t-url"><span class="t-host">https://control.opteryx.app</span>/v1/workspaces/{workspace}/notebooks/{name}</span>
    <span class="t-open"></span>
  </summary>
  <div class="api-tryit__body">
    <div class="t-field">
      <div class="t-label">Bearer token <span class="t-opt">required</span></div>
      <input type="password" class="t-token" autocomplete="off" placeholder="paste a token from the Authentication API">
      <div class="t-hint">Held in this tab only — never stored or logged. See the <a href="/docs/reference/api/authentication-api">Authentication API</a> for how to get one.</div>
    </div>
    <div class="t-field">
      <div class="t-label">Path parameters</div>
      <div class="t-params">
        <div class="t-pname">workspace<span>string · required</span></div>
        <input type="text" class="t-path" data-name="workspace" placeholder="string">
        <div class="t-pname">name<span>string · required</span></div>
        <input type="text" class="t-path" data-name="name" placeholder="string">
      </div>
    </div>
    <div class="t-actions">
      <button type="button" class="t-btn t-send">Send request</button>
      <button type="button" class="t-btn t-curl">Copy as cURL</button>
      <button type="button" class="t-btn t-python">Copy as Python</button>
    </div>
  </div>
  <div class="t-resp">
    <div class="t-resp__bar">
      <span class="t-pill"></span>
      <span class="t-meta"></span>
      <button type="button" class="t-btn t-copy-resp" hidden>Copy</button>
    </div>
    <pre class="t-pre"></pre>
    <div class="t-note"></div>
  </div>
</details>
