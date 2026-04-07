export function createPostgresAdapterContract() {
  return {
    type: 'postgres-contract',
    status: 'not-implemented',
    expectations: [
      'Provide list/get/insert/update/delete parity with the SQLite adapter.',
      'Support metadata reads and writes used during bootstrap.',
      'Keep JSON-heavy fields serialized through the shared data-store normalization layer.'
    ]
  };
}
