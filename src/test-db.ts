/*import { db } from './prisma/db.js';

async function main() {
  const deletedNote = await db.orm.public.Note
    .where({
      id: 5,
    })
    .deleteFirst();

  console.log('Note deleted successfully:');
  console.log(deletedNote);

  await db.close();
}

main().catch(async (error) => {
  console.error('Database error:', error);
  await db.close();
  process.exitCode = 1;
});*/

import { db } from './prisma/db.js';

async function main() {
  const users = await db.orm.public.User
    .where({
      id: 5,
    })
    .all();

  console.log('Stored password:', users[0]?.password);
  console.log(
    'Is bcrypt hash:',
    users[0]?.password?.startsWith('$2')
  );

  await db.close();
}

main().catch(async (error) => {
  console.error('Database error:', error);
  await db.close();
  process.exitCode = 1;
});