import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private service: OrdersService) {}

  @Get()
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Get('statuses')
  getStatuses(@Request() req: any) {
    return this.service.getStatuses(req.user.organizationId);
  }

  @Get('status-groups')
  getStatusGroups(@Request() req: any) {
    return this.service.getStatusGroups(req.user.organizationId);
  }

  @Get('types')
  getOrderTypes(@Request() req: any) {
    return this.service.getOrderTypes(req.user.organizationId);
  }

  @Get('device-types')
  getDeviceTypes(@Request() req: any) {
    return this.service.getDeviceTypes(req.user.organizationId);
  }

  @Get('device-brands')
  getDeviceBrands(@Request() req: any) {
    return this.service.getDeviceBrands(req.user.organizationId);
  }

  @Get('failure-catalog')
  getFailureCatalog(@Request() req: any) {
    return this.service.getFailureCatalog(req.user.organizationId);
  }

  @Get('line-item-types')
  getLineItemTypes(@Request() req: any) {
    return this.service.getLineItemTypes(req.user.organizationId);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(req.user.organizationId, id);
  }

  @Post()
  @Roles('admin', 'manager', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, body.location_id, body, req.user.sub);
  }

  @Put(':id')
  @Roles('admin', 'manager', 'owner', 'director')
  update(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.service.update(req.user.organizationId, id, body, req.user.sub);
  }

  @Post(':id/status')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  updateStatus(@Param('id') id: string, @Request() req: any, @Body() body: { status_id: string; comment?: string }) {
    return this.service.updateStatus(req.user.organizationId, id, body.status_id, req.user.sub, body.comment);
  }

  @Post(':id/items')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  addLineItem(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.service.addLineItem(req.user.organizationId, id, body, req.user.sub);
  }

  @Delete(':id/items/:itemId')
  @Roles('admin', 'manager', 'owner', 'director')
  removeLineItem(@Request() req: any, @Param('itemId') itemId: string) {
    return this.service.removeLineItem(req.user.organizationId, itemId, req.user.sub);
  }

  @Post(':id/comments')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  addComment(@Request() req: any, @Param('id') id: string, @Body() body: { comment: string }) {
    return this.service.addComment(req.user.organizationId, id, body.comment, req.user.sub);
  }

  @Post(':id/photos')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  addPhoto(@Request() req: any, @Param('id') id: string, @Body() body: { file_url: string; thumbnail_url?: string }) {
    return this.service.addPhoto(req.user.organizationId, id, body.file_url, req.user.sub, body.thumbnail_url);
  }
}
