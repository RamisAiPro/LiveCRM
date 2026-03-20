import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceOrderEntity } from './service-order.entity';
import { OrderLineItemEntity } from './order-line-item.entity';
import { OrderEventEntity } from './order-event.entity';
import { OrderStatusHistoryEntity } from './order-status-history.entity';
import { ServiceOrderPhotoEntity } from './service-order-photo.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceOrderEntity, OrderLineItemEntity, OrderEventEntity, OrderStatusHistoryEntity, ServiceOrderPhotoEntity])],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
