import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private service: TasksService) {}

  @Get()
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Get('kanban')
  getKanban(@Request() req: any) {
    return this.service.getKanban(req.user.organizationId);
  }

  @Get('statuses')
  getStatuses(@Request() req: any) {
    return this.service.getStatuses(req.user.organizationId);
  }

  @Post()
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, body, req.user.sub);
  }

  @Put(':id')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  update(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.service.update(req.user.organizationId, id, body);
  }

  @Put(':id/status')
  @Roles('admin', 'manager', 'master', 'owner', 'director')
  updateStatus(@Request() req: any, @Param('id') id: string, @Body() body: { status_id: string }) {
    return this.service.updateStatus(req.user.organizationId, id, body.status_id);
  }
}
