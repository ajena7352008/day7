import { db } from './prisma/db.js';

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
});