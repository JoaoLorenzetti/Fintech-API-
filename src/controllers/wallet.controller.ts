import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { WalletService } from '../services/wallet.service';

const walletService = new WalletService();

const depositSchema = z.object({
  amount: z.number().positive('O valor deve ser positivo'),
});

const transferSchema = z.object({
  receiverEmail: z.string().email('E-mail do destinatário inválido'),
  amount: z.number().positive('O valor deve ser positivo'),
  description: z.string().max(255).optional(),
});

export class WalletController {
  async getBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const result = await walletService.getBalance(userId);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  }

  async deposit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { amount } = depositSchema.parse(req.body);
      const result = await walletService.deposit(userId, amount);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  }

  async transfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const senderUserId = req.user!.userId;
      const { receiverEmail, amount, description } = transferSchema.parse(req.body);
      const result = await walletService.transfer({
        senderUserId,
        receiverEmail,
        amount,
        description,
      });
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  }

  async getTransactionHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await walletService.getTransactionHistory(userId, page, limit);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  }
}
