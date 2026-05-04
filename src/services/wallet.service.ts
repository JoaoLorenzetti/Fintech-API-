import { Decimal } from '@prisma/client/runtime/library';
import prisma from '../config/database';
import { AppError } from '../utils/AppError';

interface TransferInput {
  senderUserId: string;
  receiverEmail: string;
  amount: number;
  description?: string;
}

export class WalletService {
  async getBalance(userId: string) {
    const wallet = await prisma.wallet.findUnique({
      where: { userId },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    if (!wallet) {
      throw new AppError('Carteira não encontrada', 404);
    }

    return {
      balance: wallet.balance,
      user: wallet.user,
    };
  }

  async deposit(userId: string, amount: number) {
    if (amount <= 0) {
      throw new AppError('O valor do depósito deve ser maior que zero', 400);
    }

    const wallet = await prisma.wallet.update({
      where: { userId },
      data: {
        balance: { increment: new Decimal(amount) },
      },
    });

    return { balance: wallet.balance };
  }

  async transfer(data: TransferInput) {
    if (data.amount <= 0) {
      throw new AppError('O valor da transferência deve ser maior que zero', 400);
    }

    // Find receiver by email
    const receiverUser = await prisma.user.findUnique({
      where: { email: data.receiverEmail },
      include: { wallet: true },
    });

    if (!receiverUser || !receiverUser.wallet) {
      throw new AppError('Destinatário não encontrado', 404);
    }

    // Find sender wallet
    const senderWallet = await prisma.wallet.findUnique({
      where: { userId: data.senderUserId },
    });

    if (!senderWallet) {
      throw new AppError('Carteira do remetente não encontrada', 404);
    }

    if (senderWallet.userId === receiverUser.wallet.userId) {
      throw new AppError('Não é possível transferir para você mesmo', 400);
    }

    const transferAmount = new Decimal(data.amount);

    if (senderWallet.balance.lessThan(transferAmount)) {
      throw new AppError('Saldo insuficiente', 422);
    }

    // Execute transfer atomically with ACID guarantees
    const transaction = await prisma.$transaction(async (tx) => {
      // Deduct from sender
      const updatedSender = await tx.wallet.update({
        where: { id: senderWallet.id },
        data: { balance: { decrement: transferAmount } },
      });

      // Ensure balance doesn't go negative (double-check inside transaction)
      if (updatedSender.balance.lessThan(0)) {
        throw new AppError('Saldo insuficiente', 422);
      }

      // Credit to receiver
      await tx.wallet.update({
        where: { id: receiverUser.wallet!.id },
        data: { balance: { increment: transferAmount } },
      });

      // Record the transaction
      const newTransaction = await tx.transaction.create({
        data: {
          amount: transferAmount,
          description: data.description,
          status: 'COMPLETED',
          senderId: senderWallet.id,
          receiverId: receiverUser.wallet!.id,
        },
        include: {
          sender: { include: { user: { select: { name: true, email: true } } } },
          receiver: { include: { user: { select: { name: true, email: true } } } },
        },
      });

      return newTransaction;
    });

    return transaction;
  }

  async getTransactionHistory(userId: string, page = 1, limit = 10) {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });

    if (!wallet) {
      throw new AppError('Carteira não encontrada', 404);
    }

    const skip = (page - 1) * limit;

    const [transactions, total] = await prisma.$transaction([
      prisma.transaction.findMany({
        where: {
          OR: [{ senderId: wallet.id }, { receiverId: wallet.id }],
        },
        include: {
          sender: { include: { user: { select: { name: true, email: true } } } },
          receiver: { include: { user: { select: { name: true, email: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({
        where: {
          OR: [{ senderId: wallet.id }, { receiverId: wallet.id }],
        },
      }),
    ]);

    return {
      data: transactions.map((t) => ({
        ...t,
        type: t.senderId === wallet.id ? 'DEBIT' : 'CREDIT',
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
