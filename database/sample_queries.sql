-- Handy queries for exploring the data (works in H2 console and MySQL)

-- 1. Energy used today
SELECT SUM(consumption_kwh) AS today_kwh
FROM energy_readings
WHERE reading_time >= CURRENT_DATE;

-- 2. Daily totals for the last 14 days
SELECT CAST(reading_time AS DATE) AS day, ROUND(SUM(consumption_kwh), 2) AS kwh
FROM energy_readings
WHERE reading_time >= DATEADD('DAY', -14, CURRENT_DATE)   -- MySQL: DATE_SUB(CURDATE(), INTERVAL 14 DAY)
GROUP BY CAST(reading_time AS DATE)
ORDER BY day;

-- 3. Consumption by device type
SELECT d.type, ROUND(SUM(r.consumption_kwh), 2) AS kwh
FROM energy_readings r
JOIN devices d ON d.id = r.device_id
GROUP BY d.type
ORDER BY kwh DESC;

-- 4. Top 5 devices
SELECT d.name, ROUND(SUM(r.consumption_kwh), 2) AS kwh
FROM energy_readings r
JOIN devices d ON d.id = r.device_id
GROUP BY d.id, d.name
ORDER BY kwh DESC
LIMIT 5;
