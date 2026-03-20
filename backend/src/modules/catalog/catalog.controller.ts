import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('catalog')
export class CatalogController {
  constructor(private service: CatalogService) {}

  @Get('products')
  findProducts(@Request() req: any, @Query() query: any) {
    return this.service.findProducts(req.user.organizationId, query);
  }

  @Get('products/:id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(req.user.organizationId, id);
  }

  @Post('products')
  @Roles('admin', 'manager', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, body);
  }

  @Put('products/:id')
  @Roles('admin', 'manager', 'owner', 'director')
  update(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.service.update(req.user.organizationId, id, body);
  }

  @Get('categories')
  getCategories(@Request() req: any) {
    return this.service.getCategories(req.user.organizationId);
  }

  @Post('categories')
  @Roles('admin', 'manager', 'owner', 'director')
  createCategory(@Request() req: any, @Body() body: any) {
    return this.service.createCategory(req.user.organizationId, body);
  }
}
