import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TransactionService } from './transaction.service';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get(':userId')
  getHistory(@Param('userId', ParseIntPipe) userId: number) {
    return this.transactionService.getHistory(userId);
  }
}

