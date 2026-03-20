import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CallLogEntity } from './call-log.entity';

@Injectable()
export class TelephonyService {
  constructor(
    @InjectRepository(CallLogEntity) private repo: Repository<CallLogEntity>,
    private dataSource: DataSource,
  ) {}

  async findAll(orgId: string, query: any) {
    const qb = this.repo.createQueryBuilder('c').where('c.organization_id = :orgId', { orgId });
    if (query.direction) qb.andWhere('c.direction = :dir', { dir: query.direction });
    if (query.dateFrom) qb.andWhere('c.started_at >= :df', { df: query.dateFrom });
    if (query.dateTo) qb.andWhere('c.started_at <= :dt', { dt: query.dateTo });
    if (query.phone) qb.andWhere('c.phone_number ILIKE :ph', { ph: `%${query.phone}%` });
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('c.started_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    const enriched = await Promise.all(items.map(async (c) => {
      const cp = c.counterparty_id
        ? await this.dataSource.query('SELECT display_name FROM counterparties WHERE id = $1 AND organization_id = $2', [c.counterparty_id, orgId])
        : [{}];
      const op = c.operator_user_id
        ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1 AND organization_id = $2', [c.operator_user_id, orgId])
        : [{}];
      return { ...c, counterparty_name: cp[0]?.display_name, operator_name: op[0]?.full_name };
    }));
    return { items: enriched, total, page, limit };
  }

  async create(orgId: string, data: any) {
    const call = this.repo.create({ ...data, organization_id: orgId });
    return this.repo.save(call);
  }

  async createCounterpartyFromCall(orgId: string, callId: string, data: any, userId: string) {
    const call = await this.repo.findOne({ where: { id: callId, organization_id: orgId } });
    if (!call) throw new NotFoundException('Звонок не найден');
    const existing = await this.dataSource.query(
      'SELECT id FROM counterparties WHERE organization_id = $1 AND phone_primary = $2 AND deleted_at IS NULL LIMIT 1',
      [orgId, call.phone_number],
    );
    if (existing[0]) {
      await this.repo.update(callId, { counterparty_id: existing[0].id });
      return { counterparty_id: existing[0].id, reused: true };
    }
    const created = await this.dataSource.query(
      `INSERT INTO counterparties (organization_id, full_name, display_name, phone_primary, created_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [orgId, data.full_name || `Клиент ${call.phone_number}`, data.display_name || data.full_name || `Клиент ${call.phone_number}`, call.phone_number, userId],
    );
    await this.repo.update(callId, { counterparty_id: created[0].id });
    return { counterparty_id: created[0].id, reused: false };
  }

  async createOrderFromCall(orgId: string, callId: string, data: any, userId: string) {
    const call = await this.repo.findOne({ where: { id: callId, organization_id: orgId } });
    if (!call) throw new NotFoundException('Звонок не найден');
    if (!data.location_id) throw new BadRequestException('location_id обязателен');

    const cpId = data.counterparty_id || call.counterparty_id;
    if (!cpId) throw new BadRequestException('Сначала создайте или выберите контрагента');

    const cp = await this.dataSource.query(
      'SELECT display_name, phone_primary FROM counterparties WHERE id = $1 AND organization_id = $2 AND deleted_at IS NULL LIMIT 1',
      [cpId, orgId],
    );
    if (!cp[0]) throw new NotFoundException('Контрагент не найден');

    const lastOrder = await this.dataSource.query(
      "SELECT number FROM service_orders WHERE organization_id = $1 ORDER BY created_at DESC LIMIT 1",
      [orgId],
    );
    let nextNum = 1;
    if (lastOrder.length > 0) {
      const match = lastOrder[0].number.match(/\d+$/);
      if (match) nextNum = parseInt(match[0], 10) + 1;
    }
    const status = await this.dataSource.query(
      "SELECT id FROM order_statuses WHERE organization_id = $1 AND code = 'new' LIMIT 1",
      [orgId],
    );
    const created = await this.dataSource.query(
      `INSERT INTO service_orders (organization_id, location_id, number, counterparty_id, current_status_id, client_name_snapshot, phone_snapshot, call_summary, received_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9) RETURNING id, number`,
      [orgId, data.location_id, `CTAB${nextNum}`, cpId, status[0]?.id || null, cp[0].display_name, cp[0].phone_primary, data.call_summary || `Создано из звонка ${call.phone_number}`, userId],
    );
    await this.dataSource.query(
      `INSERT INTO order_events (service_order_id, event_type, author_id, payload_json)
       VALUES ($1, 'created_from_call', $2, $3::jsonb)`,
      [created[0].id, userId, JSON.stringify({ call_id: callId, phone: call.phone_number })],
    );
    await this.repo.update(callId, { service_order_id: created[0].id, counterparty_id: cpId });
    return { order_id: created[0].id, number: created[0].number };
  }
}
