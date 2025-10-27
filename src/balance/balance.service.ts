import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../user/entity/user.entity';
import {
  Transaction,
  TransactionAction,
} from '../transaction/entity/transaction.entity';

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);

  constructor(private readonly dataSource: DataSource) {}

  async debit(userId: number, amount: number) {
    this.logger.log(`Списание: user=${userId}, amount=${amount}`);

    return this.dataSource.transaction(async (manager) => {
      // получаем пользователя с блокировкой строки
      const user = await manager
        .getRepository(User)
        .createQueryBuilder('user')
        .where('user.id = :id', { id: userId })
        .setLock('pessimistic_write') // блокируем строку до конца транзакции
        .getOne();

      if (!user) {
        this.logger.warn(`Пользователь ${userId} не найден`);
        throw new NotFoundException(`Пользователь с id ${userId} не найден`);
      }

      const currentBalance = Number(user.balance);

      if (currentBalance < amount) {
        this.logger.warn(
          `Недостаточно средств: user=${userId}, balance=${currentBalance}`,
        );
        throw new BadRequestException('Недостаточно средств');
      }

      // обновляем баланс
      user.balance = (currentBalance - amount).toFixed(2);
      await manager.save(User, user);

      // создаём запись в историю операций внутри транзакции
      const transaction = manager.create(Transaction, {
        user,
        action: TransactionAction.DEBIT,
        amount: amount.toFixed(2),
      });
      await manager.save(Transaction, transaction);

      this.logger.log(`Списание OK: user=${userId}, balance=${user.balance}`);

      return { balance: user.balance };
    });
  }

  async getBalance(userId: number) {
    const user = await this.dataSource.getRepository(User).findOne({
      where: { id: userId },
    });

    if (!user) {
      this.logger.warn(`Пользователь ${userId} не найден`);
      throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    }

    return {
      userId: user.id,
      balance: user.balance,
    };
  }
}
