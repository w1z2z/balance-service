import { ApiProperty } from '@nestjs/swagger';

export class BalanceResponseDto {
  @ApiProperty({ example: 1, description: 'ID пользователя' })
  userId: number;

  @ApiProperty({ example: '1200.00', description: 'Текущий баланс' })
  balance: string;
}

export class DebitResponseDto {
  @ApiProperty({ example: '1100.00', description: 'Новый баланс после списания' })
  balance: string;
}

