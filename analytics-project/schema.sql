CREATE TABLE IF NOT EXISTS sales (
 id INTEGER PRIMARY KEY, date DATE NOT NULL, territory TEXT NOT NULL,
 category TEXT NOT NULL, product TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity>0),
 unit_price NUMERIC(12,2) NOT NULL CHECK(unit_price>=0), unit_cost NUMERIC(12,2) NOT NULL CHECK(unit_cost>=0)
);