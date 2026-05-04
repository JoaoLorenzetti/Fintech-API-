import { Router } from 'express';
import { WalletController } from '../controllers/wallet.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
const walletController = new WalletController();

router.use(authenticate);

/**
 * @swagger
 * /wallet/balance:
 *   get:
 *     summary: Get current wallet balance
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wallet balance retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/balance', (req, res, next) => walletController.getBalance(req, res, next));

/**
 * @swagger
 * /wallet/deposit:
 *   post:
 *     summary: Deposit funds into wallet
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 500.00
 *     responses:
 *       200:
 *         description: Deposit successful
 *       400:
 *         description: Invalid amount
 */
router.post('/deposit', (req, res, next) => walletController.deposit(req, res, next));

/**
 * @swagger
 * /wallet/transfer:
 *   post:
 *     summary: Transfer funds to another user
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [receiverEmail, amount]
 *             properties:
 *               receiverEmail:
 *                 type: string
 *                 example: jane@example.com
 *               amount:
 *                 type: number
 *                 example: 150.00
 *               description:
 *                 type: string
 *                 example: Reimbursement for dinner
 *     responses:
 *       200:
 *         description: Transfer completed successfully
 *       422:
 *         description: Insufficient funds
 *       404:
 *         description: Receiver not found
 */
router.post('/transfer', (req, res, next) => walletController.transfer(req, res, next));

/**
 * @swagger
 * /wallet/transactions:
 *   get:
 *     summary: Get transaction history (paginated)
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Transaction history with pagination
 */
router.get('/transactions', (req, res, next) => walletController.getTransactionHistory(req, res, next));

export default router;
