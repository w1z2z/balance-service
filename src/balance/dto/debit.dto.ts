import { IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DebitDto {
  @ApiProperty({ example: 100, description: 'Сумма списания' })
  @IsNumber()
  @IsPositive()
  amount: number;
}
