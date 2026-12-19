-- Revenue and gross profit by month
SELECT date_trunc('month',date)::date AS month, SUM(quantity*unit_price) AS revenue, SUM(quantity*(unit_price-unit_cost)) AS gross_profit FROM sales GROUP BY 1 ORDER BY 1;
-- Category profitability
SELECT category, SUM(quantity*unit_price) AS revenue, SUM(quantity*(unit_price-unit_cost)) AS gross_profit,
 round(100*SUM(quantity*(unit_price-unit_cost))/NULLIF(SUM(quantity*unit_price),0),2) AS margin_percent FROM sales GROUP BY category ORDER BY gross_profit DESC;
-- Territory ranking
SELECT territory, SUM(quantity*unit_price) AS revenue FROM sales GROUP BY territory ORDER BY revenue DESC;
