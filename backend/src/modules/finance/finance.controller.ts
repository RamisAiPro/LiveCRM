import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('finance')
export class FinanceController {
  constructor(private service: FinanceService) {}

  @Get('cashboxes')
  getCashboxes(@Request() req: any) { return this.service.getCashboxes(req.user.organizationId); }

  @Post('deposit')
  @Roles('admin', 'cashier', 'accountant', 'owner', 'director')
  deposit(@Request() req: any, @Body() body: any) { return this.service.deposit(req.user.organizationId, body, req.user.sub); }

  @Post('withdraw')
  @Roles('admin', 'cashier', 'accountant', 'owner', 'director')
  withdraw(@Request() req: any, @Body() body: any) { return this.service.withdraw(req.user.organizationId, body, req.user.sub); }

  @Post('transfer')
  @Roles('admin', 'accountant', 'owner', 'director')
  transfer(@Request() req: any, @Body() body: any) { return this.service.transfer(req.user.organizationId, body, req.user.sub); }

  @Get('transactions')
  getTransactions(@Request() req: any, @Query() query: any) { return this.service.getTransactions(req.user.organizationId, query); }

  @Get('articles')
  getArticles(@Request() req: any) { return this.service.getArticles(req.user.organizationId); }

  @Get('payment-methods')
  getPaymentMethods(@Request() req: any) { return this.service.getPaymentMethods(req.user.organizationId); }

  @Get('payroll/periods')
  getPayrollPeriods(@Request() req: any, @Query() query: any) { return this.service.getPayrollPeriods(req.user.organizationId, query); }

  @Get('payroll/entries/:periodId')
  getPayrollEntries(@Request() req: any, @Param('periodId') id: string) {
    return this.service.getPayrollEntries(req.user.organizationId, id);
  }

  @Post('payroll/entries')
  @Roles('admin', 'accountant', 'owner', 'director')
  createPayrollEntry(@Request() req: any, @Body() body: any) { return this.service.createPayrollEntry(req.user.organizationId, body); }

  @Get('kkm/devices')
  getKkmDevices(@Request() req: any) { return this.service.getKkmDevices(req.user.organizationId); }

  @Get('kkm/licenses')
  getKkmLicenses(@Request() req: any) { return this.service.getKkmLicenses(req.user.organizationId); }
}
