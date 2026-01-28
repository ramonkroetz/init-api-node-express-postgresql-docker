-- Up Migration
ALTER TABLE users ADD COLUMN balance DECIMAL(10, 2) DEFAULT 0;

-- Down Migration
ALTER TABLE users DROP COLUMN balance;
