import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull } from 'typeorm';
import { SalesReceiptEntity } from './sales-receipt.entity';
import { SalesReceiptItemEntity } from './sales-receipt-item.entity';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(SalesReceiptEntity) private receiptRepo: Repository<SalesReceiptEntity>,
    @InjectRepository(SalesReceiptItemEntity) private itemRepo: Repository<SalesReceiptItemEntity>,
    private dataSource: DataSource,
  ) {}

  async findAll(orgId: string, query: any) {
    const qb = this.receiptRepo.createQueryBuilder('r')
      .where('r.organization_id = :orgId', { orgId })
      .andWhere('r.deleted_at IS NULL');
    if (query.locationId) qb.andWhere('r.location_id = :lid', { lid: query.locationId });
    if (query.status) qb.andWhere('r.status = :st', { st: query.status });
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('r.created_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(orgId: string, id: string) {
    const receipt = await this.receiptRepo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!receipt) throw new NotFoundException();
    const items = await this.itemRepo.find({ where: { sales_receipt_id: id } });
    return { ...receipt, items };
  }

  async createReceipt(orgId: string, locationId: string, data: any, userId: string) {
    if (!locationId) throw new BadRequestException('location_id обязателен');
    const lastReceipt = await this.dataSource.query(
      "SELECT number FROM sales_receipts WHERE organization_id = $1 ORDER BY created_at DESC LIMIT 1", [orgId]
    );
    let nextNum = 1;
    if (lastReceipt.length > 0) {
      const match = lastReceipt[0].number.match(/\d+$/);
      if (match) nextNum = parseInt(match[0]) + 1;
    }

    return this.dataSource.transaction(async (manager) => {
      const receipt = manager.create(SalesReceiptEntity, {
        organization_id: orgId,
        location_id: locationId,
        number: `SR${String(nextNum).padStart(6, '0')}`,
        seller_id: userId,
        counterparty_id: data.counterparty_id,
        cashbox_id: data.cashbox_id,
        status: 'closed',
        closed_at: new Date(),
      });

      let subtotal = 0;
      const savedReceipt = await manager.save(receipt);

      for (const item of (data.items || [])) {
        const product = await manager.query('SELECT * FROM products WHERE id = $1 AND organization_id = $2', [item.product_id, orgId]);
        const p = product[0];
        if (!p) continue;

        const qty = item.quantity || 1;
        const unitPrice = item.unit_price || p.sale_price;
        const totalAmt = unitPrice * qty - (item.discount_amount || 0);
        subtotal += totalAmt;

        await manager.save(manager.create(SalesReceiptItemEntity, {
          sales_receipt_id: savedReceipt.id,
          product_id: item.product_id,
          name_snapshot: p.name,
          sku_snapshot: p.sku,
          quantity: qty,
          unit_price: unitPrice,
          discount_amount: item.discount_amount || 0,
          total_amount: totalAmt,
          cost_amount: p.purchase_price * qty,
        }));

        if (p.type === 'product') {
          const wh = await manager.query(
            'SELECT w.id FROM warehouses w WHERE w.location_id = $1 AND w.organization_id = $2 AND w.is_active = true LIMIT 1', [locationId, orgId]
          );
          if (wh[0]) {
            const stock = await manager.query(
              'SELECT quantity FROM stock_balances WHERE warehouse_id = $1 AND product_id = $2 LIMIT 1',
              [wh[0].id, item.product_id],
            );
            const available = Number(stock[0]?.quantity || 0);
            if (available < qty) {
              throw new BadRequestException(`Недостаточный остаток для товара "${p.name}"`);
            }
            await manager.query(
              'UPDATE stock_balances SET quantity = quantity - $1 WHERE warehouse_id = $2 AND product_id = $3',
              [qty, wh[0].id, item.product_id]
            );
            await manager.query(
              `INSERT INTO inventory_movements (organization_id, warehouse_id, product_id, movement_type, quantity, source_type, source_id, created_by)
               VALUES ($1, $2, $3, 'sale_out', $4, 'sales_receipt', $5, $6)`,
              [orgId, wh[0].id, item.product_id, -qty, savedReceipt.id, userId]
            );
          }
        }
      }

      savedReceipt.subtotal = subtotal;
      savedReceipt.total_amount = subtotal - (data.discount_amount || 0);
      savedReceipt.discount_amount = data.discount_amount || 0;
      savedReceipt.paid_amount = savedReceipt.total_amount;
      await manager.save(savedReceipt);

      if (data.cashbox_id) {
        const cashbox = await manager.query(
          'SELECT * FROM cashboxes WHERE id = $1 AND organization_id = $2 AND location_id = $3',
          [data.cashbox_id, orgId, locationId],
        );
        if (cashbox[0]) {
          const newBalance = Number(cashbox[0].cash_balance) + Number(savedReceipt.total_amount);
          await manager.query('UPDATE cashboxes SET cash_balance = $1 WHERE id = $2', [newBalance, data.cashbox_id]);
          await manager.query(
            `INSERT INTO cash_transactions (organization_id, location_id, cashbox_id, article_id, entity_type, entity_id, direction, amount, balance_after, responsible_user_id)
             VALUES ($1, $2, $3, (SELECT id FROM transaction_articles WHERE organization_id = $1 AND code = 'sale_payment' LIMIT 1), 'sales_receipt', $4, 'in', $5, $6, $7)`,
            [orgId, locationId, data.cashbox_id, savedReceipt.id, savedReceipt.total_amount, newBalance, userId]
          );
        }
        if (!cashbox[0]) {
          throw new BadRequestException('Касса не найдена для выбранной локации');
        }
      }

      return savedReceipt;
    });
  }
}
