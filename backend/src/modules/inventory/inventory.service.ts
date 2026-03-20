import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StockBalanceEntity } from './stock-balance.entity';
import { InventoryMovementEntity } from './inventory-movement.entity';
import { WarehouseEntity } from './warehouse.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(StockBalanceEntity) private stockRepo: Repository<StockBalanceEntity>,
    @InjectRepository(InventoryMovementEntity) private moveRepo: Repository<InventoryMovementEntity>,
    @InjectRepository(WarehouseEntity) private whRepo: Repository<WarehouseEntity>,
    private dataSource: DataSource,
  ) {}

  async getWarehouses(orgId: string) {
    return this.whRepo.find({ where: { organization_id: orgId, is_active: true } });
  }

  async getStockByWarehouse(orgId: string, warehouseId: string) {
    const warehouse = await this.whRepo.findOne({ where: { id: warehouseId, organization_id: orgId, is_active: true } });
    if (!warehouse) throw new NotFoundException('Склад не найден');
    return this.dataSource.query(
      `SELECT sb.*, p.name, p.sku, p.barcode, p.sale_price, p.purchase_price 
       FROM stock_balances sb JOIN products p ON p.id = sb.product_id
       JOIN warehouses w ON w.id = sb.warehouse_id
       WHERE sb.warehouse_id = $1 AND sb.quantity > 0 ORDER BY p.name`,
      [warehouseId]
    );
  }

  async getMovements(orgId: string, query: any) {
    const qb = this.moveRepo.createQueryBuilder('m')
      .where('m.organization_id = :orgId', { orgId });
    if (query.productId) qb.andWhere('m.product_id = :pid', { pid: query.productId });
    if (query.warehouseId) qb.andWhere('m.warehouse_id = :wid', { wid: query.warehouseId });
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('m.created_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async adjustStock(orgId: string, warehouseId: string, productId: string, quantity: number, type: string, sourceType?: string, sourceId?: string, userId?: string) {
    const warehouse = await this.whRepo.findOne({ where: { id: warehouseId, organization_id: orgId, is_active: true } });
    if (!warehouse) throw new NotFoundException('Склад не найден');
    if (!Number.isFinite(Number(quantity)) || Number(quantity) === 0) {
      throw new BadRequestException('quantity должен быть ненулевым числом');
    }
    return this.dataSource.transaction(async (manager) => {
      let sb = await manager.findOne(StockBalanceEntity, { where: { warehouse_id: warehouseId, product_id: productId } });
      if (!sb) {
        sb = manager.create(StockBalanceEntity, { warehouse_id: warehouseId, product_id: productId, quantity: 0, reserved_quantity: 0 });
        sb = await manager.save(sb);
      }
      const newQty = Number(sb.quantity) + Number(quantity);
      if (newQty < 0) throw new BadRequestException('Остаток не может быть отрицательным');
      sb.quantity = newQty;
      await manager.save(sb);

      const movement = manager.create(InventoryMovementEntity, {
        organization_id: orgId, warehouse_id: warehouseId, product_id: productId,
        movement_type: type, quantity, source_type: sourceType, source_id: sourceId, created_by: userId,
      });
      await manager.save(movement);
      return sb;
    });
  }
}
