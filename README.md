# City data workflows

[Explore the samples](https://odii1485.github.io/city-data-workflows/) · [Workflow instructions](#use-current-data)

[![Preview of the Austin construction example](previews/austin.png)](https://odii1485.github.io/city-data-workflows/)

Five worked examples for municipal data. Sort, search and export the sample records in your browser without an API key or a live run. The kit includes 100 sample rows, five n8n templates and five Google Sheets importers.

| Question | Sample CSV | City source |
|---|---|
| [Which Austin projects belong on a construction watchlist?](https://odii1485.github.io/city-data-workflows/index.html) | [austin](samples/austin.csv) | [City of Austin](https://data.austintexas.gov/d/3syk-w9eu) |
| [Which Seattle land use decisions could add housing?](https://odii1485.github.io/city-data-workflows/seattle-housing.html) | [seattle-housing](samples/seattle-housing.csv) | [Seattle Department of Construction and Inspections](https://data.seattle.gov/d/ht3q-kdvx) |
| [Which Chicago contract changes deserve a closer look?](https://odii1485.github.io/city-data-workflows/chicago.html) | [chicago](samples/chicago.csv) | [City of Chicago](https://data.cityofchicago.org/d/rsxa-ify5) |
| [How much time went to corrections on long Seattle reviews?](https://odii1485.github.io/city-data-workflows/seattle-review.html) | [seattle-review](samples/seattle-review.csv) | [Seattle Department of Construction and Inspections](https://data.seattle.gov/d/76t5-zqzr) |
| [Which agencies handle older 311 requests in the Mission?](https://odii1485.github.io/city-data-workflows/sf-311.html) | [sf-311](samples/sf-311.csv) | [DataSF](https://data.sf.gov/d/vw6y-z8j6) |

Samples were taken December 15, 2026. Each shows up to 20 recent results for a specific filter. These are selected city records, not complete market statistics. Each city controls its data, update schedule and usage terms. This independent project has no municipal affiliation.

## Use current data

The downloads are free to inspect. The optional live workflows use five Apify Actors published by the maintainer. Running an Actor consumes your Apify credits. An eligible paid run can earn the maintainer a share of usage fees. A 20-row run here costs $0.06005 to $0.09005 at Bronze prices. Both clients set a $0.10 limit. Each execution starts another run. Do not run both clients for the same data unless you want two runs.

### n8n

1. Pick a JSON file from [workflows](workflows) and import it into n8n from a file. The workflow is inactive and has a manual trigger.
2. Open **Get city records**. Add an HTTP Header Auth credential with name `Authorization` and value `Bearer YOUR_APIFY_TOKEN`. Store the real value only in your credential manager.
3. Review the JSON body and account limits before executing. Inspect the returned rows before attaching any destination. If the request times out, check Apify runs before retrying.

### Google Sheets

1. In a new **private** spreadsheet, open Extensions → Apps Script. Paste one file from [sheets](sheets) into the editor and save. Keep only one importer per project.
2. In Project Settings → Script properties add `APIFY_TOKEN`. Only use a project with trusted editors. A script editor could read the property. Avoid storing secrets in cells or source code.
3. Reload the spreadsheet and choose City data → Import current records. Review permissions and the cost prompt. Each successful import creates a new timestamped tab. To use a static sample instead, import its CSV directly in Sheets.

### Working with dates

To repeat a weekly report, add `"lookbackDays": 7` to an [input](inputs) and keep both fixed dates blank. The window excludes the current city day. For the San Francisco aging query keep the date range blank, since a seven-day window would exclude the older cases. City records can change retroactively. Reconcile overlapping samples before aggregating.

## Local preview

From this repository, run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. No account, backend or build step is needed.
