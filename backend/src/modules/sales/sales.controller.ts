import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private service: SalesService) {}

  @Get('receipts')
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Get('receipts/:id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(req.user.organizationId, id);
  }

  @Post('receipts')
  @Roles('admin', 'cashier', 'manager', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.createReceipt(req.user.organizationId, body.location_id, body, req.user.sub);
  }
}
