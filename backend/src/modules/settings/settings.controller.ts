import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private service: SettingsService) {}

  @Get('notifications')
  getNotifications(@Request() req: any) { return this.service.getNotifications(req.user.sub); }

  @Put('notifications/:id/read')
  markRead(@Request() req: any, @Param('id') id: string) { return this.service.markNotificationRead(req.user.sub, id); }

  @Get('themes')
  @Roles('admin', 'owner', 'director')
  getThemes(@Request() req: any) { return this.service.getThemes(req.user.organizationId); }

  @Get('preferences')
  getPreferences(@Request() req: any) { return this.service.getUserPreferences(req.user.sub); }

  @Put('preferences')
  updatePreferences(@Request() req: any, @Body() body: any) { return this.service.updateUserPreferences(req.user.sub, body); }
}
