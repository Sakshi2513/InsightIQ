CREATE TABLE IF NOT EXISTS datasets (
    id SERIAL PRIMARY KEY,
    dataset_name VARCHAR(255),
    table_name VARCHAR(255) UNIQUE,
    columns_json JSONB,
    row_count INTEGER,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);