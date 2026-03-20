import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CounterpartiesService } from './counterparties.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Counterparties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('counterparties')
export class CounterpartiesController {
  constructor(private service: CounterpartiesService) {}

  @Get()
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Get('types')
  getTypes(@Request() req: any) {
    return this.service.getTypes(req.user.organizationId);
  }

  @Get('ad-sources')
  getAdSources(@Request() req: any) {
    return this.service.getAdSources(req.user.organizationId);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(req.user.organizationId, id);
  }

  @Post()
  @Roles('admin', 'manager', 'cashier', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, { ...body, created_by: req.user.sub });
  }

  @Put(':id')
  @Roles('admin', 'manager', 'owner', 'director')
  update(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.service.update(req.user.organizationId, id, body);
  }

  @Delete(':id')
  @Roles('admin', 'owner', 'director')
  remove(@Request() req: any, @Param('id') id: string) {
    return this.service.remove(req.user.organizationId, id);
  }
}
