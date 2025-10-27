import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';
import { BalanceService } from './balance.service';
import { DebitDto } from './dto/debit.dto';
import {
  BalanceResponseDto,
  DebitResponseDto,
} from './dto/balance-response.dto';

@ApiTags('Balance')
@Controller('balance')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Получить баланс пользователя' })
  @ApiParam({ name: 'userId', example: 1, description: 'ID пользователя' })
  @ApiResponse({ status: 200, type: BalanceResponseDto })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  getBalance(@Param('userId', ParseIntPipe) userId: number) {
    return this.balanceService.getBalance(userId);
  }

  @Post('debit/:userId')
  @ApiOperation({ summary: 'Списать средства с баланса' })
  @ApiParam({ name: 'userId', example: 1, description: 'ID пользователя' })
  @ApiResponse({ status: 200, type: DebitResponseDto })
  @ApiResponse({ status: 400, description: 'Недостаточно средств' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  debit(@Param('userId', ParseIntPipe) userId: number, @Body() dto: DebitDto) {
    return this.balanceService.debit(userId, dto.amount);
  }
}
