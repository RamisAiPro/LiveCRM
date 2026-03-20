import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}

  @Get('orders')
  @Roles('admin', 'manager', 'director', 'owner', 'marketer')
  ordersReport(@Request() req: any, @Query() query: any) { return this.service.getOrdersReport(req.user.organizationId, query); }

  @Get('sales')
  @Roles('admin', 'cashier', 'accountant', 'director', 'owner', 'marketer')
  salesReport(@Request() req: any, @Query() query: any) { return this.service.getSalesReport(req.user.organizationId, query); }

  @Get('products')
  @Roles('admin', 'cashier', 'manager', 'director', 'owner', 'marketer')
  productsReport(@Request() req: any, @Query() query: any) { return this.service.getProductsReport(req.user.organizationId, query); }

  @Get('debts')
  @Roles('admin', 'accountant', 'director', 'owner')
  debtsReport(@Request() req: any, @Query() query: any) { return this.service.getDebtsReport(req.user.organizationId, query); }

  @Get('time-control')
  @Roles('admin', 'manager', 'director', 'owner', 'marketer')
  timeControlReport(@Request() req: any, @Query() query: any) { return this.service.getTimeControlReport(req.user.organizationId, query); }

  @Get('advertising')
  @Roles('admin', 'manager', 'director', 'owner', 'marketer')
  adReport(@Request() req: any, @Query() query: any) { return this.service.getAdReport(req.user.organizationId, query); }

  @Get('calls')
  @Roles('admin', 'manager', 'director', 'owner', 'marketer')
  callsReport(@Request() req: any, @Query() query: any) { return this.service.getCallsReport(req.user.organizationId, query); }
}
