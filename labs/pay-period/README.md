# Does “paid monthly” mean the job quotes a monthly salary?

[中文](README.zh-CN.md) · [Formatter](pay.mjs) · [Tests](pay.test.mjs)

A remote video editing job lists **USD 3,200–4,800 / 月**. You switch languages and see **$3,200–4,800**. Every digit survived, but two facts went missing. Which dollar does the employer mean, and how much work does that range cover?

Here is a quick way to read the original before comparing offers.

| Check | What the example says | What to watch for |
| --- | --- | --- |
| Currency | USD | A dollar sign alone could also mean Canadian dollars, for example. |
| Range | 3,200 to 4,800 | “Up to 4,800” gives you only a ceiling. |
| Rate unit | 月 means month | An hourly worker can also be paid monthly. |

Suppose the full posting says “$30/hour, paid monthly.” An applicant could ask this before trying to estimate monthly earnings.

> Which currency is the $30 hourly rate in, and how many paid hours should I expect each week? I’m reading “monthly” as the payroll schedule. Is that right?

Try this on a listing with a pay range in [HiHangjia’s remote jobs directory](https://hihangjia.com/opportunities/remote?lang=en). Write down the currency, both endpoints and the unit. On a translated listing, select **Show original** and check each item against the employer’s wording. Leave missing details blank until the employer confirms them.

## Reproduce a pay edit with a cached title

A title translation can stay valid through a pay correction. Use the [translation cache](../../cache.mjs) for the title and render the pay label from the latest structured fields each time the listing changes.

Run the tests offline from the repository root with Node.js 22 or later.

```sh
node --test labs/pay-period/pay.test.mjs
```

The last test simulates an employer switching from a monthly range to an annual one and supplying both new amounts. The title translator runs once. The two renders should read as follows.

```text
Video editor    USD 3,200–4,800 / month
Video editor    USD 38,400–57,600 / year
```

The formatter never multiplies by twelve. Contract length, bonuses and guaranteed hours can all affect annual earnings. Try removing `period` from the input. A `null` result tells the caller to show the employer’s original pay text instead of guessing a unit.

The example accepts whole amounts in three currencies and hourly, monthly or annual rates. Preserve the original wording for fractional amounts, one-sided ranges and project fees. A formatter cannot tell whether the employer entered the correct unit in the first place.

*Written by the HiHangjia team with AI assistance. The job and figures are fictional. The example is independent of the production site.*
