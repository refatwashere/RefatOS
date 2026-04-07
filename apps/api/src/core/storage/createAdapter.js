import { createSqliteAdapter } from './sqliteAdapter.js';
import { createPostgresAdapterContract } from './postgresAdapterContract.js';

export function createStorageAdapter(runtimeEnv) {
  return {
    runtime: createSqliteAdapter(runtimeEnv),
    contract: createPostgresAdapterContract()
  };
}
