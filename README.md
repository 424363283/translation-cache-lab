# When the old translation finishes last

[中文教程](README.zh-CN.md) · Node.js 22+ · Runs offline · No dependencies

[Next lab · Does “paid monthly” mean a monthly salary?](labs/pay-period/README.md)

A recruiter changes a job from **不限工作地点** (work from anywhere) to **需在新加坡居住** (must live in Singapore). Two translation requests are running. The new one finishes first, so the page looks correct. Then the old one finishes. Does the job silently become open to everyone again?

Run the two implementations against the same fictional job.

```sh
node demo.mjs
node --test
```

| What just happened | Cache by job ID and language | Cache by rules, language and source |
| --- | --- | --- |
| Recruiter edits the job | 需在新加坡居住 | 需在新加坡居住 |
| New translation arrives | Must live in Singapore. | Must live in Singapore. |
| Old translation arrives | **Work from anywhere.** | **Must live in Singapore.** |

The first test **passes when it reproduces the bug**. [The fake translator](fixtures.mjs) lets the test decide which promise resolves first. There are no timers to tune and no API calls to pay for.

## One slot, two answers

In [the unsafe view](cache.mjs), both responses write to the slot for `["job-1","en"]`. Deleting that slot at edit time would still allow the old request to refill it later.

The corrected view has two rules.

1. **Write to the key captured when the request started.** The lab uses `JSON.stringify([version, target, text])`. The old response is still a valid answer to the old question. It can go into its own slot.
2. **Render from the key for the current field.** On every edit, change the active key immediately. Show the latest source text until that exact translation is ready. A completed promise signals that the view can be read again. The callback should never assign the returned translation directly to the screen.

Try swapping the response order in [the demo](demo.mjs) by moving the old resolve **and its matching await** above the new resolve. While the new request is pending, the corrected view still shows the updated Chinese condition. [The tests](cache.test.mjs) cover that ordering, a failed request followed by a retry, and changes to the target language and translation rules.

## Reuse work without hiding an edit

Create a shared cache and a separate view for each displayed field. Two job titles with identical inputs share the same in-flight promise. If one employer edits a sentence inside the description, the **whole description field** gets a new key. The unchanged title remains reusable.

```js
import { createCache } from './cache.mjs';

const cache = createCache(async text => {
  if (text === '设计师') return 'Designer';
  throw new Error('No fixture for that text');
});
const title = cache.view();
const done = title.load({ text: '设计师', target: 'en' });
console.log(title.text); // 设计师
await done;
console.log(title.text); // Designer
```

## Before using this pattern in a service

- **Context matters.** A sales lead and a team lead require different translations. Include source language, field type, glossary version or tenant scope when they influence the answer. Use complete phrases for ambiguous terms.
- **Keep storage bounded.** The two maps here live for the process lifetime. For public data, a database can store a versioned fingerprint and a translated field. Batch only the current page's lookups. Enforce uniqueness for queued work across workers and expire unused entries. Add request deadlines so a stalled request cannot block all retries.
- **Separate freshness from accuracy.** A fresh translation can still turn a monthly salary into an annual one. Keep currency, pay period and eligibility in structured fields where possible. Check amounts and links, and let readers inspect the source.
- **Keep private data out of shared caches.** The demo uses invented public text. A fingerprint alone provides no confidentiality.

For a reader-facing example, select **Show original** on a translated listing on [HiHangjia’s remote jobs page](https://hihangjia.com/opportunities/remote?lang=en) and check the employer's wording before applying.

*Prepared by the HiHangjia team with AI assistance. This standalone demonstration uses fictional data and contains no production code.*
