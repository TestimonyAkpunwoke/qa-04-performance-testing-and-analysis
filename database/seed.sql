
INSERT INTO bookings (
    customer_name,
    email,
    check_in,
    check_out,
    total_price,
    status
)
SELECT
    'Customer ' || n,
    'customer' || n || '@example.com',
    DATE '2027-01-01' + ((n % 365)::INTEGER),
    DATE '2027-01-01' + ((n % 365)::INTEGER) + 3,
    100 + (n % 900),
    CASE
        WHEN n % 10 = 0 THEN 'cancelled'
        WHEN n % 5 = 0 THEN 'completed'
        ELSE 'confirmed'
    END
FROM generate_series(1, 10000) AS n;
