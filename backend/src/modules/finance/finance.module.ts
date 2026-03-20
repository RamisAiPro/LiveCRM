import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CashboxEntity } from './cashbox.entity';
import { CashTransactionEntity } from './cash-transaction.entity';
import { PayrollPeriodEntity } from './payroll-period.entity';
import { PayrollEntryEntity } from './payroll-entry.entity';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';

@Module({
  imports: [TypeOrmModule.forFeature([CashboxEntity, CashTransactionEntity, PayrollPeriodEntity, PayrollEntryEntity])],
  controllers: [FinanceController],
  providers: [FinanceService],
  exports: [FinanceService],
})
export class FinanceModule {}
