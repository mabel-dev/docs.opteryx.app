---
title: Query Archived Audit Logs in Your Bucket - Google Cloud and AWS CloudTrail
description: Find out who did what, and when, from audit logs archived in Google Cloud Storage or Amazon S3. Connect the bucket once, then query Google Cloud audit logs and AWS CloudTrail files with SQL, without importing them.
---

# Query Archived Audit Logs

Your archived audit logs can stay in your bucket. Connect the bucket once, then ask questions of the files with SQL. There's nothing to import and no table to set up.

This guide covers **Google Cloud audit logs** exported to Cloud Storage and **AWS CloudTrail** logs in S3.

## What You'll Be Able to Do

By the end of this page you'll be able to:

- find what an account did in a given month or day
- find who was refused access
- save the events you need as a table, and look through them in Explore

## Before You Start

- **A workspace you own, with a billing account.** Both are needed to store the credential that reads your bucket.
- **Audit logs in a bucket.** Google Cloud writes them there through a log sink, and CloudTrail through a trail.
- **A read-only credential for that bucket.** [Connect Your Bucket](/docs/getting-started/connect-your-bucket) says what to create in each cloud. If your CloudTrail files are encrypted with your own AWS KMS key, the credential also needs `kms:Decrypt` on that key.

## 1. Connect the Bucket, Once

Run one of these in Studio with your own values.

For Google Cloud:

```sql
CREATE SECRET audit_logs IN my_workspace (
    TYPE  'gcs_service_account',
    KEY   '{"type": "service_account", ...}',
    SCOPE 'gs://your-audit-logs/'
);
```

For AWS:

```sql
CREATE SECRET audit_logs IN my_workspace (
    TYPE              'aws_access_key',
    ACCESS_KEY_ID     'AKIA...',
    SECRET_ACCESS_KEY '...',
    SCOPE             's3://your-audit-logs/'
);
```

The credential is encrypted, and nobody can read it back. `SCOPE` limits which part of the bucket it can be used for.

## 2. Choose the Files

You choose the period in the path. A narrower path reads fewer files, so it's quicker and costs less.

| Logs | One month | One day |
| --- | --- | --- |
| Google Cloud | `cloudaudit.googleapis.com/activity/2026/03/*` | `cloudaudit.googleapis.com/activity/2026/03/17/*` |
| CloudTrail | `AWSLogs/123456789012/CloudTrail/us-east-1/2026/03/*` | `AWSLogs/123456789012/CloudTrail/us-east-1/2026/03/17/*` |

`*` matches folders as well as file names, so a month's path covers every day in it.

If your log sink or trail uses a prefix, put it at the start. For CloudTrail, use your own account number and region. An organization trail has the organization's ID after `AWSLogs/`.

> Be Aware: a `WHERE` clause on the time narrows the rows you get back, not the files that are read. Put the period in the path.

## Google Cloud Audit Logs

Each line of the file is one event, so `as_variant => 'log'` gives you one row per event. The details are under `protoPayload`.

### What Did This Account Do?

```sql
SELECT log->>'timestamp' AS at,
       log->'protoPayload'->>'methodName' AS action,
       log->'protoPayload'->>'resourceName' AS resource
  FROM READ_JSONL('gs://your-audit-logs/cloudaudit.googleapis.com/activity/2026/03/*',
                  as_variant => 'log',
                  credentials => 'my_workspace.audit_logs')
 WHERE log->'protoPayload'->'authenticationInfo'->>'principalEmail' = 'ann@example.com'
 ORDER BY at;
```

### Who Was Refused Access?

Google Cloud records a refusal as status code 7:

```sql
SELECT log->'protoPayload'->'authenticationInfo'->>'principalEmail' AS who,
       log->'protoPayload'->>'methodName' AS action,
       COUNT(*) AS times
  FROM READ_JSONL('gs://your-audit-logs/cloudaudit.googleapis.com/activity/2026/03/*',
                  as_variant => 'log',
                  credentials => 'my_workspace.audit_logs')
 WHERE log->'protoPayload'->'status'->>'code' = '7'
 GROUP BY who, action
 ORDER BY times DESC;
```

Reads of data are in a separate log, `cloudaudit.googleapis.com/data_access`. For most services, Google Cloud only records it if you turned it on.

## AWS CloudTrail

A CloudTrail file is one JSON document with a list of events under `Records`. `as_variant => 'file'` reads each file as one row, and `CROSS JOIN UNNEST` turns the list into one row per event. The files are gzipped, and Opteryx reads them as they are.

### What Did This User Do?

```sql
SELECT event->>'eventTime' AS at,
       event->>'eventSource' AS service,
       event->>'eventName' AS action,
       event->>'sourceIPAddress' AS ip
  FROM READ_JSONL('s3://your-audit-logs/AWSLogs/123456789012/CloudTrail/us-east-1/2026/03/*',
                  as_variant => 'file',
                  credentials => 'my_workspace.audit_logs')
 CROSS JOIN UNNEST(file->'Records') AS event
 WHERE event->'userIdentity'->>'arn' = 'arn:aws:iam::123456789012:user/ann'
 ORDER BY at;
```

Some events have no `arn`, such as those made by an AWS service. When someone assumes a role, the `arn` names the role and the session, not the user.

### Who Was Refused Access?

```sql
SELECT event->'userIdentity'->>'arn' AS who,
       event->>'eventName' AS action,
       COUNT(*) AS times
  FROM READ_JSONL('s3://your-audit-logs/AWSLogs/123456789012/CloudTrail/us-east-1/2026/03/*',
                  as_variant => 'file',
                  credentials => 'my_workspace.audit_logs')
 CROSS JOIN UNNEST(file->'Records') AS event
 WHERE event->>'errorCode' = 'AccessDenied'
 GROUP BY who, action
 ORDER BY times DESC;
```

Some services use another code, such as `Client.UnauthorizedOperation` for EC2. To see which codes your logs hold, group by `event->>'errorCode'`.

## Save the Part You Need (Optional)

To keep evidence for a case, or to look through the events without writing more SQL, save them as a table. Turn the time into a `TIMESTAMP`, and give each detail you'll filter on its own column.

From Google Cloud logs:

```sql
CREATE TABLE my_workspace.cases.case_1042 AS
SELECT CAST(log->>'timestamp' AS TIMESTAMP) AS at,
       log->'protoPayload'->>'serviceName' AS service,
       log->'protoPayload'->>'methodName' AS action,
       log->'protoPayload'->>'resourceName' AS resource,
       log->'protoPayload'->'requestMetadata'->>'callerIp' AS ip
  FROM READ_JSONL('gs://your-audit-logs/cloudaudit.googleapis.com/activity/2026/03/*',
                  as_variant => 'log',
                  credentials => 'my_workspace.audit_logs')
 WHERE log->'protoPayload'->'authenticationInfo'->>'principalEmail' = 'ann@example.com';
```

From CloudTrail:

```sql
CREATE TABLE my_workspace.cases.case_1043 AS
SELECT CAST(event->>'eventTime' AS TIMESTAMP) AS at,
       event->>'eventSource' AS service,
       event->>'eventName' AS action,
       event->'userIdentity'->>'arn' AS who,
       event->>'sourceIPAddress' AS ip
  FROM READ_JSONL('s3://your-audit-logs/AWSLogs/123456789012/CloudTrail/us-east-1/2026/03/*',
                  as_variant => 'file',
                  credentials => 'my_workspace.audit_logs')
 CROSS JOIN UNNEST(file->'Records') AS event;
```

Create the `cases` collection first, with [CREATE COLLECTION](/docs/reference/sql/statements/create-collection). The table counts toward your storage; the rest of the archive stays in your bucket.

Then open the table's menu in Studio's catalog and choose **Explore**. You'll see when the events happened, and you can click a service, an action or an address to narrow them down. Explore opens tables and views, not files in a bucket, so save the events first. See [Exploring a Dataset](/docs/guides/exploring-a-dataset).

## What It Costs

You're charged for the data a query reads. JSON files count at their full uncompressed size, so a gzipped log counts for more than its size in the bucket. Your cloud provider may also charge for the download. See the [Cost Model](/docs/core-concepts/cost-model).

## If Something Goes Wrong

| You see | What to do |
| --- | --- |
| `Dataset ... cannot be found` | No files match the path. Check the account number, region, month and any prefix. |
| No rows | Run the query without its `WHERE` clause and with `LIMIT 10`. Names are case sensitive: it's `file->'Records'`, not `file->'records'`. |
| `a VARIANT value is not a JSON list` | The value inside `UNNEST` isn't a list. For CloudTrail, use `file->'Records'`. |
| `CROSS JOIN UNNEST requires an ARRAY, VECTOR or VARIANT type column` | Use `->` inside `UNNEST`, not `->>`, and check the read has `as_variant`. |
| Permission denied by S3 on encrypted files | Give the credential `kms:Decrypt` on the key that encrypts your logs. |

## See Also

- [READ_JSONL](/docs/reference/sql/statements/read-jsonl): every option for reading the files
- [CROSS JOIN UNNEST](/docs/reference/sql/statements/joins#cross-join-unnest): how lists become rows
- [Secret Management](/docs/reference/sql/advanced/adv-secret-management): permissions, and rotating a credential
