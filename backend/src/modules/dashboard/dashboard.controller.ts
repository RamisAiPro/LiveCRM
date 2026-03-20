import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from '../analytics/analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('summary')
  getSummary(@Request() req: any, @Query('locationId') locationId?: string) {
    return this.analyticsService.getDashboardSummary(req.user.organizationId, locationId);
  }
}
