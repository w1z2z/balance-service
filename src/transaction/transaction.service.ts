import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './entity/transaction.entity';
import { User } from '../user/entity/user.entity';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getHistory(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      this.logger.warn(`Пользователь ${userId} не найден`);
      throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    }

    const transactions = await this.transactionRepository.find({
      where: { user: { id: userId } },
      order: { ts: 'DESC' },
    });

    return {
      userId,
      currentBalance: user.balance,
      transactions: transactions.map((t) => ({
        id: t.id,
        action: t.action,
        amount: t.amount,
        timestamp: t.ts,
      })),
    };
  }
}
