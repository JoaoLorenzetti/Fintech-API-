import { AuthService } from '../src/services/auth.service';
import { AppError } from '../src/utils/AppError';

// Mock Prisma
jest.mock('../src/config/database', () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    wallet: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

import prisma from '../src/config/database';

const authService = new AuthService();

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-key';
  });

  describe('register', () => {
    it('should throw 409 if email already exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({ id: '1', email: 'test@test.com' });

      await expect(
        authService.register({ name: 'Test', email: 'test@test.com', password: 'password123' })
      ).rejects.toThrow(new AppError('Email already in use', 409));
    });

    it('should create user and wallet in a transaction', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(null);

      (prisma.$transaction as jest.Mock).mockImplementationOnce(async (callback) => {
        const txMock = {
          user: { create: jest.fn().mockResolvedValue({ id: 'uuid-1', name: 'John', email: 'john@test.com' }) },
          wallet: { create: jest.fn().mockResolvedValue({ id: 'wallet-1' }) },
        };
        return callback(txMock);
      });

      const result = await authService.register({
        name: 'John',
        email: 'john@test.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe('john@test.com');
    });
  });

  describe('login', () => {
    it('should throw 401 if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(
        authService.login({ email: 'notfound@test.com', password: '123456' })
      ).rejects.toThrow(new AppError('Invalid credentials', 401));
    });
  });
});
