import { Controller, Get, Post, Body, Query, UseGuards, Request, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TelephonyService } from './telephony.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Telephony')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('calls')
export class TelephonyController {
  constructor(private service: TelephonyService) {}

  @Get()
  @Roles('admin', 'manager', 'marketer', 'director', 'owner')
  findAll(@Request() req: any, @Query() query: any) {
    return this.service.findAll(req.user.organizationId, query);
  }

  @Post()
  @Roles('admin', 'manager', 'marketer', 'director', 'owner')
  create(@Request() req: any, @Body() body: any) {
    return this.service.create(req.user.organizationId, body);
  }

  @Post(':id/create-counterparty')
  @Roles('admin', 'manager', 'marketer', 'director', 'owner')
  createCounterparty(@Request() req: any, @Param('id') callId: string, @Body() body: any) {
    return this.service.createCounterpartyFromCall(req.user.organizationId, callId, body, req.user.sub);
  }

  @Post(':id/create-order')
  @Roles('admin', 'manager', 'marketer', 'director', 'owner')
  createOrder(@Request() req: any, @Param('id') callId: string, @Body() body: any) {
    return this.service.createOrderFromCall(req.user.organizationId, callId, body, req.user.sub);
  }
}
