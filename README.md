# Catalog Check

Review a simple-product CSV before importing it into WooCommerce. Find the first occurrence of a repeated SKU and export a correction list without sending catalog data to a server.

## Try it in 30 seconds

Open **index.html** in a modern browser and select **Try sample data**. Five products produce three flagged records.

| Record | Finding | Suggested correction |
| --- | --- | --- |
| 3 | Sale price 990 exceeds regular price 900 | Check which price was intended |
| 4 | bg-10 repeats BG-10 from record 2 | Verify the product identifier |
| 5 | Missing product name | Supply the storefront title |

Choose a file to replace the sample. **Export JSON** saves the complete report. The original CSV is never modified.

## Input contract

Use a UTF-8 comma-separated file up to 5 MB with these English headings in any order. Sale price is optional.

~~~csv
SKU,Name,Regular price,Sale price
M-10,"Mug, blue",900,750
M-11,Travel mug,1250,
~~~

These are project rules for a curated catalog. Each product needs a name and a unique SKU after trimming and case conversion. Prices must be nonnegative with at most two decimal places. A sale must undercut the regular price. Other columns are ignored.

## Implementation

The parser handles escaped quotes, embedded commas and multiline fields. Findings use logical record numbers including the header. A Map tracks the first record per SKU. Integer cents keep decimal comparisons exact. The browser renders at most 100 findings.

The checker only sees this file. It cannot detect conflicts with existing store records or validate variations, inventory or tax settings. Test imports on staging.

## Development

Run `node --test` with Node.js 22. No dependency installation or build is required. The included GitHub Actions workflow runs the suite on pushes and pull requests.
