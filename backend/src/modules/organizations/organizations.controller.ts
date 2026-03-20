import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private service: OrganizationsService) {}

  @Get('current')
  async getCurrent(@Request() req: any) {
    return this.service.getOrganization(req.user.organizationId);
  }

  @Get('locations')
  async getLocations(@Request() req: any) {
    return this.service.getLocations(req.user.organizationId);
  }

  @Post('locations')
  async createLocation(@Request() req: any, @Body() body: any) {
    return this.service.createLocation(req.user.organizationId, body);
  }
}
