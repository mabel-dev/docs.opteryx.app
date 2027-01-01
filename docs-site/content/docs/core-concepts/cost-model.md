# Cost Model

Opteryx charges for what you use. Every account gets a free allowance, and you
pay only for usage beyond it — small workloads generally stay inside the free
allowance and cost nothing.

## Free allowance

How much you get depends on whether you've set up billing. Setting it up gives
you five times as much, and lets you go over the allowance instead of being cut
off when you reach it.

| | Without billing set up | With billing set up |
|---|---|---|
| Storage | 5 GB at any one time | 25 GB at any one time |
| Data queried | 1 GB a day (about 30 GB a month) | 5 GB a day (about 150 GB a month) |

**Your allowance resets every day, and doesn't roll over.** A quiet day doesn't
earn you a bigger allowance tomorrow. Each day is counted on its own, so a
single heavy day can be chargeable even when the month is quiet overall.

**The allowance belongs to the account, not to each person.** Everyone working
under a billing account shares one allowance across every workspace — ten people
on one account share one allowance between them, rather than getting one each.
The five-times figure is flat: an account with fifty users gets the same
allowance as an account with two.

If you haven't set up billing, the smaller allowance is yours alone and you
can't be charged anything. When you reach it, further usage is blocked until the
allowance resets the next day.

## Prices

Usage beyond your free allowance is charged at:

| | Price |
|---|---|
| Storage | £0.00003 per GB per hour (about £0.02 per GB a month) |
| Data queried | £0.004 per GB |

Monthly figures on this page are rough guides based on a 30-day month. Billing
is worked out day by day, so the length of a calendar month never changes what
you get or what you pay.

These prices are reviewed from time to time. You get at least 30 days' notice
before any of them change — see [Billing terms](#billing-terms).

## Data transfer charges

Opteryx runs on Google Cloud in `us-east1` (South Carolina, USA). When a query
reads files in your own bucket, your cloud provider may charge you for moving
that data to us. That charge is on your provider's bill, not ours.

**For files in S3, it can be far more than the query itself.** From US East
(N. Virginia), [AWS lists $0.09 per GB](https://aws.amazon.com/s3/pricing/) after
the first 100 GB each month, which is about $90 per TB. For example, if your
queries read 6 TB from S3 in a 30-day month, spread evenly, with billing set up:

| | Working | Cost |
|---|---|---|
| Opteryx, data queried | (6,000 GB − 150 GB free) × £0.004 | £23.40 |
| AWS, data leaving S3 | (6,000 GB − 100 GB free) × $0.09 | $531.00 |

AWS counts everything that leaves S3, which can be more than your query needs.
For example, Opteryx downloads a whole Parquet file
[to learn its columns](/docs/getting-started/connect-your-bucket). AWS also charges
for requests. Prices checked 1 January 2027.

- **Light or selective reads from S3** suit the hosted service.
- **Heavy, regular reads from S3** usually cost less with a query engine that runs
  in the same AWS region as your bucket, such as Athena or
  [Opteryx Core](/docs/getting-started/installation) on your own machine there.
- **Files in Google Cloud Storage** avoid the AWS charge. Google may still charge
  for transfer if your bucket is in another region.

## Estimate your cost

Enter what you expect to use. Every price and allowance in this calculator is
the one in the tables above. It doesn't include
[data transfer charges](#data-transfer-charges) from your cloud provider.

<div class="cost-calc"
     data-days="30"
     data-price-storage="0.00003"
     data-price-data="0.004"
     data-free-storage="5"
     data-free-data="1"
     data-paid-storage="25"
     data-paid-data="5">
  <noscript>The calculator needs JavaScript. The prices and allowances it works
  from are in the tables above.</noscript>
</div>

## Plans

- **Free** — no billing set up. The smaller allowance at no charge; usage above
  it is blocked rather than billed.
- **Paid** — billing set up. Five times the allowance, with usage above it
  charged at the prices above.
- **Enterprise** — custom pricing and volume discounts. Contact sales.

## How usage is measured

**Storage** — the total size of all datasets in your workspaces. We check your
storage once an hour and compare each check against your allowance on its own.
If you're 1 GB over the allowance for three hours, you pay for 1 GB for those
three hours and nothing for the other twenty-one. Your allowance isn't a pot you
draw down over the day or the month; it's the level above which you're charged
at each check.

**Data queried** — the total amount of data read from your datasets while
running your queries, with a minimum of **10 MB for each dataset a query
reads**. Every query costs something to run, even one that reads almost nothing,
so a query that reads 2 MB from one table counts as 10 MB, and a join of two
small tables counts as 20 MB. Queries over more than 10 MB per dataset count
exactly what they read.

- Queries with no table, such as `SELECT 1`, and counts answered from dataset
  statistics count as one dataset: 10 MB.
- Generated data used as a table (`VALUES`, `GENERATE_SERIES`, `UNNEST`)
  counts 10 MB for each one.
- Statements that change things — creating, altering or dropping tables and
  views, granting access, `ANALYZE` — count at least 10 MB.
- `EXPLAIN`, `SHOW` and `SET` are free.
- Exporting your own tables is free for 30 days [if you are leaving](/docs/guides/downloading-large-results#if-you-are-leaving).

Query details in Studio show **Data billed**, which counts against your
allowance, and — when the minimum applied — **Data read**, what the query
actually read.

For versioned datasets, every retained version counts toward your storage.
Maintenance work such as compaction or cleanup can change how your data is
stored, so the amount of data a query reads may change over time.

1 GB = 1,000,000,000 bytes.

## Billing terms

- Every user belongs to a single billing account, which receives one
  consolidated invoice each month covering all usage under it.
- Your free allowance is applied to each day's usage first. You're charged only
  for what exceeds it that day.
- The full daily allowance is available on every day your account exists,
  including the day you create it — it isn't reduced for a partial first day.
- Charges accrue daily and are invoiced monthly in GBP.
- Usage is rounded up to the next whole unit (10.1 GB is billed as 11 GB), and
  charges are rounded up to the nearest penny (£0.01).
- Prices and allowances are reviewed from time to time. We give at least 30
  days' notice of a change, by email to your billing contact or in the service,
  and the change takes effect at the start of the next billing month after that
  notice. If a change increases what you pay and you don't want to accept it,
  you can close your account before it takes effect.
- All prices are exclusive of VAT and any other applicable taxes, which are
  added where required by law.
