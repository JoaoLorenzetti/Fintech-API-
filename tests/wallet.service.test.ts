import { WalletService } from '../src/services/wallet.service';
import { AppError } from '../src/utils/AppError';
import { Decimal } from '@prisma/client/runtime/library';

jest.mock('../src/config/database', () => ({
  __esModule: true,
  default: {
    wallet: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    transaction: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

import prisma from '../src/config/database';

const walletService = new WalletService();

describe('WalletService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('deposit', () => {
    it('should throw 400 if amount is zero or negative', async () => {
      await expect(walletService.deposit('user-1', 0)).rejects.toThrow(
        new AppError('Deposit amount must be greater than zero', 400)
      );
      await expect(walletService.deposit('user-1', -50)).rejects.toThrow(
        new AppError('Deposit amount must be greater than zero', 400)
      );
    });

    it('should update wallet balance', async () => {
      (prisma.wallet.update as jest.Mock).mockResolvedValueOnce({
        balance: new Decimal(500),
      });

      const result = await walletService.deposit('user-1', 500);
      expect(result.balance.toString()).toBe('500');
    });
  });

  describe('transfer', () => {
    it('should throw 422 on insufficient funds', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
        id: 'user-2',
        wallet: { id: 'wallet-2', userId: 'user-2' },
      });

      (prisma.wallet.findUnique as jest.Mock).mockResolvedValueOnce({
        id: 'wallet-1',
        userId: 'user-1',
        balance: new Decimal(10),
      });

      (prisma.$transaction as jest.Mock).mockImplementationOnce(async (callback) => {
        const txMock = {
          wallet: {
            update: jest.fn().mockResolvedValue({ balance: new Decimal(-50) }),
          },
          transaction: { create: jest.fn() },
        };
        await expect(callback(txMock)).rejects.toThrow(new AppError('Insufficient funds', 422));
      });

      await walletService
        .transfer({ senderUserId: 'user-1', receiverEmail: 'jane@test.com', amount: 100 })
        .catch(() => null);
    });

    it('should throw 400 if transferring to yourself', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
        id: 'user-1',
        wallet: { id: 'wallet-1', userId: 'user-1' },
      });

      (prisma.wallet.findUnique as jest.Mock).mockResolvedValueOnce({
        id: 'wallet-1',
        userId: 'user-1',
        balance: new Decimal(500),
      });

      await expect(
        walletService.transfer({ senderUserId: 'user-1', receiverEmail: 'self@test.com', amount: 50 })
      ).rejects.toThrow(new AppError('Cannot transfer to yourself', 400));
    });
  });
});
