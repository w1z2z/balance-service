import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { BalanceService } from './balance.service';
import { DebitDto } from './dto/debit.dto';

@Controller('balance')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get(':userId')
  getBalance(@Param('userId', ParseIntPipe) userId: number) {
    return this.balanceService.getBalance(userId);
  }

  @Post('debit/:userId')
  debit(@Param('userId', ParseIntPipe) userId: number, @Body() dto: DebitDto) {
    return this.balanceService.debit(userId, dto.amount);
  }
}
