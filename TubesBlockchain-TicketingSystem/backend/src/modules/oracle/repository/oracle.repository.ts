import { desc, eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../../db';
import { oracleLogs } from '../../../db/schema';
import type { OracleRequestType, OracleResult } from '../entity/oracle.enum';

interface CreateOracleLogParams {
  requestType: OracleRequestType;
  parameters: Record<string, unknown>;
  region?: string;
  result: OracleResult;
  responseData?: Record<string, unknown>;
  signature?: string;
  error?: string;
  timestamp: Date;
}

export class OracleRepository {
  async createLog(params: CreateOracleLogParams) {
    const id = uuidv4();
    await db.insert(oracleLogs).values({
      id,
      requestType: params.requestType,
      parameters: params.parameters,
      region: params.region,
      result: params.result,
      responseData: params.responseData,
      signature: params.signature,
      error: params.error,
      timestamp: params.timestamp,
    });
    return id;
  }

  async getLogById(id: string) {
    const [log] = await db.select().from(oracleLogs).where(eq(oracleLogs.id, id)).limit(1);
    return log ?? null;
  }

  async getLogs(limit = 100, offset = 0) {
    return await db.select().from(oracleLogs).limit(limit).offset(offset).orderBy(desc(oracleLogs.createdAt));
  }
}

export const oracleRepository = new OracleRepository();
