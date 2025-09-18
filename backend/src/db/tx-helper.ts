import * as mysql from 'mysql2/promise';

export async function queryRowsTx<R = any>(
  conn: mysql.PoolConnection,
  sql: string,
  params: any[] = [],
): Promise<R[]> {
  const [rows] = await conn.query<mysql.RowDataPacket[]>(sql, params);
  return rows as unknown as R[];
}

export async function execTx(
  conn: mysql.PoolConnection,
  sql: string,
  params: any[] = [],
): Promise<mysql.ResultSetHeader> {
  const [res] = await conn.execute<mysql.ResultSetHeader>(sql, params);
  return res;
}
