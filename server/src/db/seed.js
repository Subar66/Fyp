// Demo data for development ONLY. Safe to run more than once.
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const DEMO_PASSWORD = 'Password123!';

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = [
    ['Admin User', 'admin@rallyrank.test', 'admin', 'Kathmandu'],
    ['Player One', 'player1@rallyrank.test', 'player', 'Kathmandu'],
    ['Player Two', 'player2@rallyrank.test', 'player', 'Lalitpur'],
    ['Venue Manager', 'manager@rallyrank.test', 'venue_manager', 'Kathmandu'],
    ['Pro Shop Seller', 'seller@rallyrank.test', 'seller', 'Kathmandu'],
  ];
  for (const [name, email, role, location] of users) {
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, location)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
      [name, email, hash, role, location],
    );
  }
  await pool.query(`UPDATE users SET email_verified = TRUE WHERE email LIKE '%@rallyrank.test'`);
  const id = async (email) =>
    (await pool.query('SELECT id FROM users WHERE email = $1', [email])).rows[0].id;
  const [p1, p2, manager, seller] = await Promise.all([
    id('player1@rallyrank.test'),
    id('player2@rallyrank.test'),
    id('manager@rallyrank.test'),
    id('seller@rallyrank.test'),
  ]);

  for (const player of [p1, p2]) {
    await pool.query(
      `INSERT INTO rankings (user_id, category_id)
       SELECT $1, id FROM ranking_categories WHERE code = 'singles'
       ON CONFLICT (user_id, category_id) DO NOTHING`,
      [player],
    );
  }

  const venueExists = await pool.query('SELECT 1 FROM venues WHERE manager_id = $1', [manager]);
  if (venueExists.rowCount === 0) {
    const { rows } = await pool.query(
      `INSERT INTO venues (manager_id, name, address, latitude, longitude, description)
       VALUES ($1, 'Demo Pickleball Arena', 'Gairidhara, Kathmandu', 27.7172, 85.3240,
               'Sample venue for development') RETURNING id`,
      [manager],
    );
    for (let day = 1; day <= 3; day += 1) {
      for (const hour of [7, 8, 17, 18]) {
        await pool.query(
          `INSERT INTO court_slots (venue_id, court_name, starts_at, ends_at, price)
           VALUES ($1, 'Court 1',
                   date_trunc('day', now()) + ($2 || ' days')::interval + ($3 || ' hours')::interval,
                   date_trunc('day', now()) + ($2 || ' days')::interval + ($3 || ' hours')::interval + interval '1 hour',
                   500)
           ON CONFLICT DO NOTHING`,
          [rows[0].id, String(day), String(hour)],
        );
      }
    }
  }

  const productExists = await pool.query('SELECT 1 FROM products WHERE seller_id = $1', [seller]);
  if (productExists.rowCount === 0) {
    const products = [
      ['Demo Carbon Paddle', 'paddles', 8500, 10],
      ['Outdoor Pickleballs (3 pack)', 'balls', 900, 50],
      ['Court Shoes', 'shoes', 6500, 15],
    ];
    for (const [name, category, price, stock] of products) {
      await pool.query(
        'INSERT INTO products (seller_id, name, category, price, stock) VALUES ($1, $2, $3, $4, $5)',
        [seller, name, category, price, stock],
      );
    }
  }

  await pool.query(
    `INSERT INTO communities (name, description, created_by)
     VALUES ('Kathmandu Pickleball', 'Find games and talk pickleball', $1)
     ON CONFLICT (name) DO NOTHING`,
    [p1],
  );

  console.log('Seed complete. Demo logins use password:', DEMO_PASSWORD);
  console.log(users.map((u) => `  ${u[1]}  (${u[2]})`).join('\n'));
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
