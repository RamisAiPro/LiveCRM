import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull } from 'typeorm';
import { ServiceOrderEntity } from './service-order.entity';
import { OrderLineItemEntity } from './order-line-item.entity';
import { OrderEventEntity } from './order-event.entity';
import { OrderStatusHistoryEntity } from './order-status-history.entity';
import { ServiceOrderPhotoEntity } from './service-order-photo.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(ServiceOrderEntity) private repo: Repository<ServiceOrderEntity>,
    @InjectRepository(OrderLineItemEntity) private lineRepo: Repository<OrderLineItemEntity>,
    @InjectRepository(OrderEventEntity) private eventRepo: Repository<OrderEventEntity>,
    @InjectRepository(OrderStatusHistoryEntity) private historyRepo: Repository<OrderStatusHistoryEntity>,
    @InjectRepository(ServiceOrderPhotoEntity) private photoRepo: Repository<ServiceOrderPhotoEntity>,
    private dataSource: DataSource,
  ) {}

  async findAll(orgId: string, query: any) {
    const qb = this.repo.createQueryBuilder('o')
      .where('o.organization_id = :orgId', { orgId })
      .andWhere('o.deleted_at IS NULL');
    if (query.locationId) qb.andWhere('o.location_id = :locId', { locId: query.locationId });
    if (query.statusId) qb.andWhere('o.current_status_id = :sId', { sId: query.statusId });
    if (query.statusGroupId) {
      qb.andWhere('o.current_status_id IN (SELECT id FROM order_statuses WHERE group_id = :gId)', { gId: query.statusGroupId });
    }
    if (query.search) {
      qb.andWhere('(o.number ILIKE :s OR o.client_name_snapshot ILIKE :s OR o.phone_snapshot ILIKE :s)', { s: `%${query.search}%` });
    }
    if (query.managerId) qb.andWhere('o.manager_id = :mId', { mId: query.managerId });
    if (query.masterId) qb.andWhere('o.master_id = :mastId', { mastId: query.masterId });
    
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('o.received_at', 'DESC').skip((page - 1) * limit).take(limit);
    
    const [items, total] = await qb.getManyAndCount();

    const enriched = await Promise.all(items.map(async (o) => {
      const status = await this.dataSource.query('SELECT s.*, g.name as group_name, g.color as group_color FROM order_statuses s LEFT JOIN order_status_groups g ON g.id = s.group_id WHERE s.id = $1', [o.current_status_id]);
      const orderType = await this.dataSource.query('SELECT name FROM order_types WHERE id = $1', [o.order_type_id]);
      const counterparty = o.counterparty_id ? await this.dataSource.query('SELECT display_name, phone_primary FROM counterparties WHERE id = $1', [o.counterparty_id]) : [{}];
      const manager = o.manager_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [o.manager_id]) : [{}];
      const master = o.master_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [o.master_id]) : [{}];
      const device = o.device_id ? await this.dataSource.query('SELECT dt.name as device_type_name FROM devices d LEFT JOIN device_types dt ON dt.id = d.device_type_id WHERE d.id = $1', [o.device_id]) : [{}];
      const failures = await this.dataSource.query('SELECT sof.custom_failure_text, fc.name FROM service_order_failures sof LEFT JOIN failure_catalog fc ON fc.id = sof.failure_catalog_id WHERE sof.service_order_id = $1 ORDER BY position_no', [o.id]);
      return {
        ...o,
        status_info: status[0] || null,
        order_type_name: orderType[0]?.name,
        counterparty_name: counterparty[0]?.display_name || o.client_name_snapshot,
        counterparty_phone: counterparty[0]?.phone_primary || o.phone_snapshot,
        manager_name: manager[0]?.full_name,
        master_name: master[0]?.full_name,
        device_type_name: device[0]?.device_type_name,
        failures: failures.map((f: any) => f.name || f.custom_failure_text),
      };
    }));
    return { items: enriched, total, page, limit };
  }

  async findOne(orgId: string, id: string) {
    const order = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    
    const status = await this.dataSource.query('SELECT s.*, g.name as group_name, g.code as group_code FROM order_statuses s LEFT JOIN order_status_groups g ON g.id = s.group_id WHERE s.id = $1', [order.current_status_id]);
    const lineItems = await this.lineRepo.find({ where: { service_order_id: id }, order: { created_at: 'ASC' } });
    const events = await this.eventRepo.find({ where: { service_order_id: id }, order: { happened_at: 'DESC' } });
    const history = await this.historyRepo.find({ where: { service_order_id: id }, order: { changed_at: 'DESC' } });
    const photos = await this.photoRepo.find({ where: { service_order_id: id }, order: { sort_order: 'ASC' } });
    const failures = await this.dataSource.query('SELECT sof.*, fc.name as catalog_name FROM service_order_failures sof LEFT JOIN failure_catalog fc ON fc.id = sof.failure_catalog_id WHERE sof.service_order_id = $1', [id]);
    
    const enrichedEvents = await Promise.all(events.map(async (e) => {
      const author = e.author_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [e.author_id]) : [{}];
      return { ...e, author_name: author[0]?.full_name };
    }));

    const enrichedHistory = await Promise.all(history.map(async (h) => {
      const from = h.from_status_id ? await this.dataSource.query('SELECT name, color FROM order_statuses WHERE id = $1', [h.from_status_id]) : [{}];
      const to = h.to_status_id ? await this.dataSource.query('SELECT name, color FROM order_statuses WHERE id = $1', [h.to_status_id]) : [{}];
      const user = h.changed_by ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [h.changed_by]) : [{}];
      return { ...h, from_status_name: from[0]?.name, to_status_name: to[0]?.name, from_status_color: from[0]?.color, to_status_color: to[0]?.color, changed_by_name: user[0]?.full_name };
    }));

    const enrichedLines = await Promise.all(lineItems.map(async (l) => {
      const master = l.master_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [l.master_id]) : [{}];
      const litType = l.line_item_type_id ? await this.dataSource.query('SELECT code, name FROM line_item_types WHERE id = $1', [l.line_item_type_id]) : [{}];
      return { ...l, master_name: master[0]?.full_name, line_type_code: litType[0]?.code, line_type_name: litType[0]?.name };
    }));

    return {
      ...order,
      status_info: status[0],
      line_items: enrichedLines,
      events: enrichedEvents,
      status_history: enrichedHistory,
      photos,
      failures,
    };
  }

  async create(orgId: string, locationId: string, data: any, userId: string) {
    const lastOrder = await this.dataSource.query(
      "SELECT number FROM service_orders WHERE organization_id = $1 ORDER BY created_at DESC LIMIT 1",
      [orgId]
    );
    let nextNum = 1;
    if (lastOrder.length > 0) {
      const match = lastOrder[0].number.match(/\d+$/);
      if (match) nextNum = parseInt(match[0]) + 1;
    }
    const number = `CTAB${nextNum}`;

    const defaultStatus = await this.dataSource.query(
      "SELECT id FROM order_statuses WHERE organization_id = $1 AND code = 'new' LIMIT 1", [orgId]
    );

    const order = this.repo.create({
      organization_id: orgId,
      location_id: locationId,
      number,
      current_status_id: defaultStatus[0]?.id,
      received_at: new Date(),
      created_by: userId,
      ...data,
    }) as unknown as ServiceOrderEntity;
    const saved = await this.repo.save(order);

    if (data.failures && Array.isArray(data.failures)) {
      for (let i = 0; i < data.failures.length; i++) {
        await this.dataSource.query(
          'INSERT INTO service_order_failures (service_order_id, failure_catalog_id, custom_failure_text, position_no) VALUES ($1, $2, $3, $4)',
          [saved.id, data.failures[i].failure_catalog_id || null, data.failures[i].custom_failure_text || null, i + 1]
        );
      }
    }

    await this.eventRepo.save(this.eventRepo.create({
      service_order_id: saved.id,
      event_type: 'created',
      author_id: userId,
      payload_json: { number },
    }));

    if (saved.current_status_id) {
      await this.historyRepo.save(this.historyRepo.create({
        service_order_id: saved.id,
        to_status_id: saved.current_status_id,
        changed_by: userId,
      }));
    }

    return saved;
  }

  async updateStatus(orgId: string, id: string, statusId: string, userId: string, comment?: string) {
    const order = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();

    const prevStatusId = order.current_status_id;
    const lastHistory = await this.historyRepo.findOne({ where: { service_order_id: id }, order: { changed_at: 'DESC' } });
    const duration = lastHistory ? Math.floor((Date.now() - new Date(lastHistory.changed_at).getTime()) / 1000) : undefined;

    const targetStatus = await this.dataSource.query(
      'SELECT is_terminal, is_paid_required, name FROM order_statuses WHERE id = $1 AND organization_id = $2 LIMIT 1',
      [statusId, orgId],
    );
    if (!targetStatus[0]) {
      throw new BadRequestException('Некорректный статус');
    }
    const lineItemsCount = await this.dataSource.query(
      'SELECT COUNT(*)::int as cnt FROM order_line_items WHERE service_order_id = $1',
      [id],
    );
    if (targetStatus[0].is_terminal) {
      if (Number(lineItemsCount[0]?.cnt || 0) === 0) {
        throw new BadRequestException('Нельзя закрыть заказ без работ и материалов');
      }
      if (targetStatus[0].is_paid_required && Number(order.paid_amount || 0) < Number(order.total_amount || 0)) {
        throw new BadRequestException('Нельзя выдать заказ без полной оплаты');
      }
    }

    await this.repo.update(id, { current_status_id: statusId, updated_by: userId });

    await this.historyRepo.save(this.historyRepo.create({
      service_order_id: id,
      from_status_id: prevStatusId,
      to_status_id: statusId,
      changed_by: userId,
      comment,
      duration_sec_from_previous: duration,
    }));

    const statusInfo = await this.dataSource.query('SELECT name FROM order_statuses WHERE id = $1', [statusId]);
    await this.eventRepo.save(this.eventRepo.create({
      service_order_id: id,
      event_type: 'status_changed',
      author_id: userId,
      payload_json: { from: prevStatusId, to: statusId, status_name: statusInfo[0]?.name },
    }));

    const newStatus = await this.dataSource.query('SELECT is_terminal FROM order_statuses WHERE id = $1 AND organization_id = $2', [statusId, orgId]);
    if (newStatus[0]?.is_terminal) {
      await this.repo.update(id, { is_closed: true });
    }

    return this.findOne(orgId, id);
  }

  async update(orgId: string, id: string, data: Partial<ServiceOrderEntity>, userId: string) {
    const order = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    await this.repo.update(id, { ...data, updated_by: userId });
    await this.eventRepo.save(this.eventRepo.create({
      service_order_id: id,
      event_type: 'updated',
      author_id: userId,
      payload_json: { fields: Object.keys(data) },
    }));
    return this.findOne(orgId, id);
  }

  async addLineItem(orgId: string, orderId: string, data: any, userId: string) {
    const order = await this.repo.findOne({ where: { id: orderId, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    const quantity = Number(data.quantity || 1);
    const salePrice = Number(data.sale_price || 0);
    const discountAmount = Number(data.discount_amount || 0);
    const discountPercent = Number(data.discount_percent || 0);
    const computedDiscount = discountAmount > 0 ? discountAmount : (salePrice * quantity * discountPercent) / 100;

    const item = this.lineRepo.create({
      service_order_id: orderId,
      ...data,
      quantity,
      sale_price: salePrice,
      discount_amount: computedDiscount,
    }) as unknown as OrderLineItemEntity;
    item.total_amount = (salePrice * quantity) - computedDiscount;
    item.cost_amount = Number(data.purchase_price || 0) * quantity;
    item.payroll_amount = Number(data.payroll_amount || 0) > 0 ? Number(data.payroll_amount) : (item.total_amount * Number(data.payroll_percent || 0)) / 100;
    const saved = await this.lineRepo.save(item);
    await this.recalcOrderTotals(orgId, orderId, userId);
    return saved;
  }

  async removeLineItem(orgId: string, itemId: string, userId: string) {
    const item = await this.lineRepo.findOne({ where: { id: itemId } });
    if (!item) throw new NotFoundException();
    const order = await this.repo.findOne({ where: { id: item.service_order_id, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    await this.lineRepo.remove(item);
    await this.recalcOrderTotals(orgId, item.service_order_id, userId);
    return { success: true };
  }

  async addComment(orgId: string, orderId: string, comment: string, userId: string) {
    const order = await this.repo.findOne({ where: { id: orderId, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    if (!comment?.trim()) throw new BadRequestException('Комментарий пуст');
    const event = this.eventRepo.create({
      service_order_id: orderId,
      event_type: 'comment',
      author_id: userId,
      payload_json: { comment: comment.trim() },
    });
    await this.eventRepo.save(event);
    return this.findOne(orgId, orderId);
  }

  async addPhoto(orgId: string, orderId: string, fileUrl: string, userId: string, thumbnailUrl?: string) {
    const order = await this.repo.findOne({ where: { id: orderId, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    if (!fileUrl?.trim()) throw new BadRequestException('URL фото обязателен');
    const existing = await this.photoRepo.count({ where: { service_order_id: orderId } });
    const photo = this.photoRepo.create({
      service_order_id: orderId,
      file_url: fileUrl.trim(),
      thumbnail_url: thumbnailUrl?.trim() || undefined,
      sort_order: existing + 1,
      uploaded_by: userId,
    }) as ServiceOrderPhotoEntity;
    await this.photoRepo.save(photo);
    await this.eventRepo.save(this.eventRepo.create({
      service_order_id: orderId,
      event_type: 'photo_added',
      author_id: userId,
      payload_json: { file_url: photo.file_url },
    }));
    return this.findOne(orgId, orderId);
  }

  private async recalcOrderTotals(orgId: string, orderId: string, userId: string) {
    const items = await this.lineRepo.find({ where: { service_order_id: orderId } });
    const subtotal = items.reduce((sum, i) => sum + Number(i.total_amount || 0), 0);
    const order = await this.repo.findOne({ where: { id: orderId, organization_id: orgId, deleted_at: IsNull() } });
    if (!order) throw new NotFoundException();
    const discountType = order.discount_type || 'none';
    const discountValue = Number(order.discount_value || 0);
    const discount = discountType === 'percent' ? (subtotal * discountValue) / 100 : discountValue;
    const total = Math.max(subtotal - discount, 0);
    await this.repo.update(orderId, { total_amount: total, updated_by: userId });
    await this.eventRepo.save(this.eventRepo.create({
      service_order_id: orderId,
      event_type: 'totals_recalculated',
      author_id: userId,
      payload_json: { subtotal, discount, total },
    }));
  }

  async getStatuses(orgId: string) {
    return this.dataSource.query(
      'SELECT s.*, g.name as group_name, g.code as group_code, g.color as group_color FROM order_statuses s LEFT JOIN order_status_groups g ON g.id = s.group_id WHERE s.organization_id = $1 ORDER BY s.sort_order',
      [orgId]
    );
  }

  async getStatusGroups(orgId: string) {
    const groups = await this.dataSource.query(
      'SELECT * FROM order_status_groups WHERE organization_id = $1 ORDER BY sort_order', [orgId]
    );
    for (const g of groups) {
      const count = await this.dataSource.query(
        'SELECT COUNT(*) as cnt FROM service_orders WHERE organization_id = $1 AND current_status_id IN (SELECT id FROM order_statuses WHERE group_id = $2) AND deleted_at IS NULL',
        [orgId, g.id]
      );
      g.order_count = parseInt(count[0]?.cnt || '0');
    }
    return groups;
  }

  async getOrderTypes(orgId: string) {
    return this.dataSource.query('SELECT * FROM order_types WHERE organization_id = $1 AND is_active = true ORDER BY sort_order', [orgId]);
  }

  async getDeviceTypes(orgId: string) {
    return this.dataSource.query('SELECT * FROM device_types WHERE organization_id = $1 AND is_active = true ORDER BY name', [orgId]);
  }

  async getDeviceBrands(orgId: string) {
    return this.dataSource.query('SELECT * FROM device_brands WHERE organization_id = $1 AND is_active = true ORDER BY name', [orgId]);
  }

  async getFailureCatalog(orgId: string) {
    return this.dataSource.query('SELECT * FROM failure_catalog WHERE organization_id = $1 AND is_active = true ORDER BY sort_order', [orgId]);
  }

  async getLineItemTypes(orgId: string) {
    return this.dataSource.query('SELECT * FROM line_item_types WHERE organization_id = $1', [orgId]);
  }
}
