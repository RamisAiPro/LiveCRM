import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull } from 'typeorm';
import { ProductEntity } from './product.entity';
import { ProductCategoryEntity } from './product-category.entity';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(ProductEntity) private prodRepo: Repository<ProductEntity>,
    @InjectRepository(ProductCategoryEntity) private catRepo: Repository<ProductCategoryEntity>,
    private dataSource: DataSource,
  ) {}

  async findProducts(orgId: string, query: any) {
    const qb = this.prodRepo.createQueryBuilder('p')
      .where('p.organization_id = :orgId', { orgId })
      .andWhere('p.deleted_at IS NULL');
    if (query.search) qb.andWhere('(p.name ILIKE :s OR p.sku ILIKE :s OR p.barcode ILIKE :s)', { s: `%${query.search}%` });
    if (query.type) qb.andWhere('p.type = :type', { type: query.type });
    if (query.categoryId) qb.andWhere('p.category_id = :catId', { catId: query.categoryId });
    if (query.inStock === 'true') {
      qb.andWhere('EXISTS (SELECT 1 FROM stock_balances sb WHERE sb.product_id = p.id AND sb.quantity > 0)');
    }
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('p.name', 'ASC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    const enriched = await Promise.all(items.map(async (p) => {
      const stock = await this.dataSource.query(
        'SELECT w.name as warehouse_name, w.location_id, sb.quantity, sb.reserved_quantity FROM stock_balances sb JOIN warehouses w ON w.id = sb.warehouse_id WHERE sb.product_id = $1', [p.id]
      );
      const cat = p.category_id ? await this.catRepo.findOne({ where: { id: p.category_id } }) : null;
      return { ...p, stock, category_name: cat?.name };
    }));
    return { items: enriched, total, page, limit };
  }

  async findOne(orgId: string, id: string) {
    const p = await this.prodRepo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!p) throw new NotFoundException();
    const stock = await this.dataSource.query(
      'SELECT w.name as warehouse_name, w.location_id, sb.quantity, sb.reserved_quantity FROM stock_balances sb JOIN warehouses w ON w.id = sb.warehouse_id WHERE sb.product_id = $1', [id]
    );
    return { ...p, stock };
  }

  async create(orgId: string, data: Partial<ProductEntity>) {
    const p = this.prodRepo.create({ ...data, organization_id: orgId });
    return this.prodRepo.save(p);
  }

  async update(orgId: string, id: string, data: Partial<ProductEntity>) {
    const p = await this.prodRepo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!p) throw new NotFoundException();
    await this.prodRepo.update(id, data);
    return this.findOne(orgId, id);
  }

  async getCategories(orgId: string) {
    return this.catRepo.find({ where: { organization_id: orgId, is_active: true }, order: { sort_order: 'ASC' } });
  }

  async createCategory(orgId: string, data: Partial<ProductCategoryEntity>) {
    return this.catRepo.save(this.catRepo.create({ ...data, organization_id: orgId }));
  }
}
