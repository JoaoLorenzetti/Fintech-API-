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
 *     summary: Consultar saldo da carteira
 *     tags: [Carteira]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saldo retornado com sucesso
 *       401:
 *         description: Não autorizado
 */
router.get('/balance', (req, res, next) => walletController.getBalance(req, res, next));

/**
 * @swagger
 * /wallet/deposit:
 *   post:
 *     summary: Depositar fundos na carteira
 *     tags: [Carteira]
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
 *         description: Depósito realizado com sucesso
 *       400:
 *         description: Valor inválido
 */
router.post('/deposit', (req, res, next) => walletController.deposit(req, res, next));

/**
 * @swagger
 * /wallet/transfer:
 *   post:
 *     summary: Transferir fundos para outro usuário
 *     tags: [Carteira]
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
 *                 example: maria@exemplo.com
 *               amount:
 *                 type: number
 *                 example: 150.00
 *               description:
 *                 type: string
 *                 example: Reembolso do jantar
 *     responses:
 *       200:
 *         description: Transferência realizada com sucesso
 *       422:
 *         description: Saldo insuficiente
 *       404:
 *         description: Destinatário não encontrado
 */
router.post('/transfer', (req, res, next) => walletController.transfer(req, res, next));

/**
 * @swagger
 * /wallet/transactions:
 *   get:
 *     summary: Histórico de transações (paginado)
 *     tags: [Carteira]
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
 *         description: Histórico de transações com paginação
 */
router.get('/transactions', (req, res, next) => walletController.getTransactionHistory(req, res, next));

export default router;
