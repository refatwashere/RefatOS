import Database from 'better-sqlite3';

export function createSqliteAdapter(runtimeEnv) {
  const db = new Database(runtimeEnv.sqlitePath);
  db.pragma('journal_mode = WAL');

  return {
    type: 'sqlite',
    db,
    exec(sql) {
      db.exec(sql);
    },
    prepare(sql) {
      return db.prepare(sql);
    },
    transaction(handler) {
      return db.transaction(handler);
    },
    close() {
      db.close();
    }
  };
}
