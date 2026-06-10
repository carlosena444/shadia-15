const db = require("../db");

async function main() {
  try {
    console.log("Conectando y listando tablas...");
    const tables = await db.raw("SHOW TABLES");
    console.log("Tables result:", JSON.stringify(tables[0] || tables));

    const want = ["users", "guests", "arrival_history"];
    for (const t of want) {
      try {
        const rc = await db.raw(`SHOW CREATE TABLE \`${t}\``);
        console.log(`--- SHOW CREATE TABLE ${t} ---`);
        // result shape: [ [ { 'Table': 'users', 'Create Table': '...' } ], ... ]
        const rows = rc[0];
        if (rows && rows.length > 0) {
          console.log(rows[0]);
        } else {
          console.log(`${t} not found`);
        }
        const count = await db(t).count("* as cnt");
        console.log(`Count ${t}:`, count[0].cnt);
      } catch (e) {
        console.error(`Error reading table ${t}:`, e.message);
      }
    }
  } catch (e) {
    console.error("DB error", e.message);
  } finally {
    db.destroy();
  }
}

main();
