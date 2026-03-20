import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockBalanceEntity } from './stock-balance.entity';
import { InventoryMovementEntity } from './inventory-movement.entity';
import { WarehouseEntity } from './warehouse.entity';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';

@Module({
  imports: [TypeOrmModule.forFeature([StockBalanceEntity, InventoryMovementEntity, WarehouseEntity])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
