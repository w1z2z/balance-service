import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';
import { TransactionService } from './transaction.service';
import { TransactionHistoryResponseDto } from './dto/transaction-response.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Получить историю транзакций' })
  @ApiParam({ name: 'userId', example: 1, description: 'ID пользователя' })
  @ApiResponse({ status: 200, type: TransactionHistoryResponseDto })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  getHistory(@Param('userId', ParseIntPipe) userId: number) {
    return this.transactionService.getHistory(userId);
  }
}

