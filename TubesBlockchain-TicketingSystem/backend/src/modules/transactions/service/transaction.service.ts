import { nanoid } from 'nanoid';
import { NotFoundError } from '../../../core/errors';
import { transactionRepository } from '../repository/transaction.repository';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../entity/transaction.dto';
import type { TransactionResponse } from '../entity/transaction.dao';

export const transactionService = {
  async createTransaction(data: CreateTransactionInput): Promise<TransactionResponse> {
    const user = await transactionRepository.findOrCreateUserByAddress(data.fromAddress);

    if (!user) {
      throw new Error('Failed to create or find user');
    }

    const transactionId = `txn_${nanoid()}`;

    const transaction = await transactionRepository.createTransaction(
      user.id,
      transactionId,
      data
    );

    if (!transaction) {
      throw new Error('Failed to create transaction');
    }

    return {
      id: transaction.id,
      txHash: transaction.txHash,
      userId: transaction.userId,
      eventId: transaction.eventId,
      tokenId: transaction.tokenId,
      type: transaction.type,
      amount: transaction.amount.toString(),
      status: transaction.status,
      fromAddress: transaction.fromAddress,
      toAddress: transaction.toAddress,
      blockNumber: transaction.blockNumber ? Number(transaction.blockNumber) : null,
      gasUsed: transaction.gasUsed?.toString() ?? null,
      gasFee: transaction.gasFee?.toString() ?? null,
      createdAt: transaction.createdAt.toISOString(),
      updatedAt: transaction.updatedAt.toISOString(),
    };
  },

  async getTransactionByTxHash(txHash: string): Promise<TransactionResponse> {
    const transaction = await transactionRepository.findByTxHash(txHash);

    if (!transaction) {
      throw new NotFoundError('Transaction');
    }

    return {
      id: transaction.id,
      txHash: transaction.txHash,
      userId: transaction.userId,
      eventId: transaction.eventId,
      tokenId: transaction.tokenId,
      type: transaction.type,
      amount: transaction.amount.toString(),
      status: transaction.status,
      fromAddress: transaction.fromAddress,
      toAddress: transaction.toAddress,
      blockNumber: transaction.blockNumber ? Number(transaction.blockNumber) : null,
      gasUsed: transaction.gasUsed?.toString() ?? null,
      gasFee: transaction.gasFee?.toString() ?? null,
      createdAt: transaction.createdAt.toISOString(),
      updatedAt: transaction.updatedAt.toISOString(),
    };
  },

  async updateTransaction(
    txHash: string,
    data: UpdateTransactionInput
  ): Promise<TransactionResponse> {
    const existing = await transactionRepository.findByTxHash(txHash);

    if (!existing) {
      throw new NotFoundError('Transaction');
    }

    const updated = await transactionRepository.updateTransaction(txHash, data);

    return {
      id: updated!.id,
      txHash: updated!.txHash,
      userId: updated!.userId,
      eventId: updated!.eventId,
      tokenId: updated!.tokenId,
      type: updated!.type,
      amount: updated!.amount.toString(),
      status: updated!.status,
      fromAddress: updated!.fromAddress,
      toAddress: updated!.toAddress,
      blockNumber: updated!.blockNumber ? Number(updated!.blockNumber) : null,
      gasUsed: updated!.gasUsed?.toString() ?? null,
      gasFee: updated!.gasFee?.toString() ?? null,
      createdAt: updated!.createdAt.toISOString(),
      updatedAt: updated!.updatedAt.toISOString(),
    };
  },
};
