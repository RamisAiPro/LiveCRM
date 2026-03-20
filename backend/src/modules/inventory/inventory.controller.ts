import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private service: InventoryService) {}

  @Get('warehouses')
  getWarehouses(@Request() req: any) {
    return this.service.getWarehouses(req.user.organizationId);
  }

  @Get('stock/:warehouseId')
  getStock(@Request() req: any, @Param('warehouseId') id: string) {
    return this.service.getStockByWarehouse(req.user.organizationId, id);
  }

  @Get('movements')
  getMovements(@Request() req: any, @Query() query: any) {
    return this.service.getMovements(req.user.organizationId, query);
  }

  @Post('adjust')
  @Roles('admin', 'manager', 'cashier', 'owner', 'director')
  adjust(@Request() req: any, @Body() body: any) {
    return this.service.adjustStock(req.user.organizationId, body.warehouse_id, body.product_id, body.quantity, body.type, body.source_type, body.source_id, req.user.sub);
  }
}
