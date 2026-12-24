SELECT
  u.email,
  COUNT(r.id) AS recipes_count
FROM users AS u
INNER JOIN recipes AS r ON r.owner_id = u.id
GROUP BY u.id, u.email
ORDER BY recipes_count DESC;