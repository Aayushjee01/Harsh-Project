import { get, run } from '../../src/db.js';

async function main() {
  const existing = await get('SELECT id FROM users WHERE card_number = ?', ['1234567890']);
  if (!existing) {
    await run('INSERT INTO users (card_number, pin, name, balance) VALUES (?, ?, ?, ?)', [
      '1234567890',
      '1234',
      'John Doe',
      500.0,
    ]);
  }
}

main()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Seed failed', err);
    process.exit(1);
  });


