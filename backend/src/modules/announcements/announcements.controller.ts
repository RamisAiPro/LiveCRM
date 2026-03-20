import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnnouncementsService } from './announcements.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Announcements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('announcements')
export class AnnouncementsController {
  constructor(private service: AnnouncementsService) {}

  @Get()
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Post()
  @Roles('admin', 'manager', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, body, req.user.sub);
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
