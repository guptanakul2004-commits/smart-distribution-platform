# Synthetic FMCG sales analytics — SQL + Power BI

This self-contained analytics case study uses fictional records only. Import sales.csv into Power BI Desktop as Sales (quantity Whole Number, unit_price and unit_cost Decimal Number, date Date). Create measures in measures.dax. Build cards for Revenue, Gross Profit and Margin %, a monthly trend, category chart and territory filter. No PBIX file is supplied; the included CSV and measures are reproducible inputs.

PostgreSQL: run schema.sql, then in psql from this folder: \copy sales FROM 'sales.csv' WITH (FORMAT csv, HEADER true); then run analysis.sql.
