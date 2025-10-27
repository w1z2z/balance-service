import { Module } from '@nestjs/common';
import { BalanceController } from './balance.controller';
import { BalanceService } from './balance.service';

@Module({
  providers: [BalanceService],
  controllers: [BalanceController],
})
export class BalanceModule {}
