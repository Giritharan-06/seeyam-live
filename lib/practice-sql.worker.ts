import initSqlJs from "sql.js/dist/sql-asm.js";
import type { Database, SqlValue } from "sql.js";

let database: Promise<Database> | undefined;

self.onmessage = async ({ data }: MessageEvent<{ sql: string; seed: SqlValue[][] }>) => {
  try {
    database ??= initSqlJs().then(({ Database }) => {
      const db = new Database();
      db.run("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, course TEXT, campus TEXT, salary_lpa REAL, company TEXT, status TEXT)");
      for (const row of data.seed) db.run("INSERT INTO students VALUES (?, ?, ?, ?, ?, ?, ?)", row);
      return db;
    });
    const db = await database;
    const before = Number(db.exec("SELECT total_changes()")[0].values[0][0]);
    let columns: string[] = [];
    let rows: SqlValue[][] = [];
    let truncated = false;

    for (const statement of db.iterateStatements(data.sql)) {
      columns = statement.getColumnNames();
      rows = [];
      truncated = false;
      while (statement.step()) {
        if (rows.length === 500) { truncated = true; break; }
        rows.push(statement.get());
      }
    }

    const changes = Number(db.exec("SELECT total_changes()")[0].values[0][0]) - before;
    if (!columns.length && db.exec("SELECT 1 FROM sqlite_schema WHERE name='students' AND type='table'")[0]) {
      const result = db.exec("SELECT * FROM students LIMIT 501")[0];
      columns = result?.columns ?? [];
      rows = result?.values.slice(0, 500) ?? [];
      truncated = (result?.values.length ?? 0) > 500;
    }
    self.postMessage({ columns, rows, changes, truncated });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Unable to run this query." });
  }
};
