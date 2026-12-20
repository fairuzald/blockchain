import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { transactions, users } from '../../../db/schema';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../entity/transaction.dto';

export const transactionRepository = {
  async createTransaction(userId: string, transactionId: string, data: CreateTransactionInput) {
    const [transaction] = await db
      .insert(transactions)
      .values({
        id: transactionId,
        txHash: data.txHash,
        userId,
        eventId: data.eventId ?? null,
        tokenId: data.tokenId ?? null,
        type: data.type,
        amount: Number(data.amount),
        status: 'PENDING',
        fromAddress: data.fromAddress,
        toAddress: data.toAddress,
      })
      .returning();

    return transaction;
  },

  async findByTxHash(txHash: string) {
    return db.query.transactions.findFirst({
      where: eq(transactions.txHash, txHash),
    });
  },

  async updateTransaction(txHash: string, data: UpdateTransactionInput) {
    const updateData: Record<string, unknown> = {
      status: data.status,
      updatedAt: new Date(),
    };

    if (data.blockNumber) updateData.blockNumber = BigInt(data.blockNumber);
    if (data.gasUsed) updateData.gasUsed = BigInt(data.gasUsed);
    if (data.gasFee) updateData.gasFee = BigInt(data.gasFee);

    const [updated] = await db
      .update(transactions)
      .set(updateData)
      .where(eq(transactions.txHash, txHash))
      .returning();

    return updated;
  },

  async findOrCreateUserByAddress(address: string) {
    let user = await db.query.users.findFirst({
      where: eq(users.walletAddress, address.toLowerCase()),
    });

    if (!user) {
      const [newUser] = await db
        .insert(users)
        .values({
          id: `usr_${address.slice(2, 12)}`,
          walletAddress: address.toLowerCase(),
          email: `${address.toLowerCase()}@placeholder.com`,
          REDACTED,
          role: 'BUYER',
        })
        .returning();

      user = newUser;
    }

    return user;
  },
};
