import { ApiProperty } from '@nestjs/swagger';

class TransactionItemDto {
  @ApiProperty({ example: 1, description: 'ID транзакции' })
  id: number;

  @ApiProperty({ example: 'debit', enum: ['debit', 'credit'], description: 'Тип операции' })
  action: string;

  @ApiProperty({ example: '100.00', description: 'Сумма' })
  amount: string;

  @ApiProperty({ example: '2024-10-27T12:34:56.789Z', description: 'Время операции' })
  timestamp: Date;
}

export class TransactionHistoryResponseDto {
  @ApiProperty({ example: 1, description: 'ID пользователя' })
  userId: number;

  @ApiProperty({ example: '1100.00', description: 'Текущий баланс' })
  currentBalance: string;

  @ApiProperty({ type: [TransactionItemDto], description: 'История транзакций' })
  transactions: TransactionItemDto[];
}

