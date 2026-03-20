import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CashboxEntity } from './cashbox.entity';
import { CashTransactionEntity } from './cash-transaction.entity';
import { PayrollPeriodEntity } from './payroll-period.entity';
import { PayrollEntryEntity } from './payroll-entry.entity';

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(CashboxEntity) private cashboxRepo: Repository<CashboxEntity>,
    @InjectRepository(CashTransactionEntity) private txRepo: Repository<CashTransactionEntity>,
    @InjectRepository(PayrollPeriodEntity) private periodRepo: Repository<PayrollPeriodEntity>,
    @InjectRepository(PayrollEntryEntity) private entryRepo: Repository<PayrollEntryEntity>,
    private dataSource: DataSource,
  ) {}

  async getCashboxes(orgId: string) {
    return this.cashboxRepo.find({ where: { organization_id: orgId, is_active: true }, order: { name: 'ASC' } });
  }

  private parseAmount(amount: unknown): number {
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      throw new BadRequestException('Сумма должна быть положительным числом');
    }
    return parsed;
  }

  async deposit(orgId: string, data: any, userId: string) {
    const amount = this.parseAmount(data.amount);
    return this.dataSource.transaction(async (manager) => {
      const cb = await manager.getRepository(CashboxEntity)
        .createQueryBuilder('cb')
        .setLock('pessimistic_write')
        .where('cb.id = :id', { id: data.cashbox_id })
        .andWhere('cb.organization_id = :orgId', { orgId })
        .getOne();
      if (!cb) throw new NotFoundException('Касса не найдена');
      cb.cash_balance = Number(cb.cash_balance) + amount;
      await manager.save(cb);
      const tx = manager.create(CashTransactionEntity, {
        organization_id: orgId, location_id: cb.location_id, cashbox_id: data.cashbox_id,
        direction: 'in', amount, balance_after: cb.cash_balance,
        responsible_user_id: userId, comment: data.comment,
        article_id: data.article_id,
      });
      return manager.save(tx);
    });
  }

  async withdraw(orgId: string, data: any, userId: string) {
    const amount = this.parseAmount(data.amount);
    return this.dataSource.transaction(async (manager) => {
      const cb = await manager.getRepository(CashboxEntity)
        .createQueryBuilder('cb')
        .setLock('pessimistic_write')
        .where('cb.id = :id', { id: data.cashbox_id })
        .andWhere('cb.organization_id = :orgId', { orgId })
        .getOne();
      if (!cb) throw new NotFoundException('Касса не найдена');
      if (Number(cb.cash_balance) < amount) {
        throw new BadRequestException('Недостаточно средств в кассе');
      }
      cb.cash_balance = Number(cb.cash_balance) - amount;
      await manager.save(cb);
      const tx = manager.create(CashTransactionEntity, {
        organization_id: orgId, location_id: cb.location_id, cashbox_id: data.cashbox_id,
        direction: 'out', amount, balance_after: cb.cash_balance,
        responsible_user_id: userId, comment: data.comment,
        recipient_counterparty_id: data.recipient_counterparty_id,
        article_id: data.article_id,
      });
      return manager.save(tx);
    });
  }

  async transfer(orgId: string, data: any, userId: string) {
    const amount = this.parseAmount(data.amount);
    if (data.from_cashbox_id === data.to_cashbox_id) {
      throw new BadRequestException('Кассы отправителя и получателя должны отличаться');
    }
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(CashboxEntity);
      const from = await repo.createQueryBuilder('cb')
        .setLock('pessimistic_write')
        .where('cb.id = :id', { id: data.from_cashbox_id })
        .andWhere('cb.organization_id = :orgId', { orgId })
        .getOne();
      const to = await repo.createQueryBuilder('cb')
        .setLock('pessimistic_write')
        .where('cb.id = :id', { id: data.to_cashbox_id })
        .andWhere('cb.organization_id = :orgId', { orgId })
        .getOne();
      if (!from || !to) throw new NotFoundException('Касса не найдена');
      if (Number(from.cash_balance) < amount) {
        throw new BadRequestException('Недостаточно средств в кассе отправителя');
      }
      from.cash_balance = Number(from.cash_balance) - amount;
      to.cash_balance = Number(to.cash_balance) + amount;
      await manager.save(from);
      await manager.save(to);

      const transferArticle = await manager.query(
        "SELECT id FROM transaction_articles WHERE organization_id = $1 AND code = 'transfer' LIMIT 1",
        [orgId],
      );

      await manager.save(manager.create(CashTransactionEntity, {
        organization_id: orgId, location_id: from.location_id, cashbox_id: data.from_cashbox_id, related_cashbox_id: data.to_cashbox_id,
        direction: 'out', amount, balance_after: from.cash_balance,
        responsible_user_id: userId, comment: data.comment,
        article_id: transferArticle[0]?.id,
      }));
      await manager.save(manager.create(CashTransactionEntity, {
        organization_id: orgId, location_id: to.location_id, cashbox_id: data.to_cashbox_id, related_cashbox_id: data.from_cashbox_id,
        direction: 'in', amount, balance_after: to.cash_balance,
        responsible_user_id: userId, comment: data.comment,
        article_id: transferArticle[0]?.id,
      }));
      return { from_balance: from.cash_balance, to_balance: to.cash_balance };
    });
  }

  async getTransactions(orgId: string, query: any) {
    const qb = this.txRepo.createQueryBuilder('t')
      .where('t.organization_id = :orgId', { orgId });
    if (query.cashboxId) qb.andWhere('t.cashbox_id = :cbId', { cbId: query.cashboxId });
    if (query.direction) qb.andWhere('t.direction = :dir', { dir: query.direction });
    if (query.dateFrom) qb.andWhere('t.posted_at >= :df', { df: query.dateFrom });
    if (query.dateTo) qb.andWhere('t.posted_at <= :dt', { dt: query.dateTo });
    const page = query.page || 1;
    const limit = query.limit || 50;
    qb.orderBy('t.posted_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    const enriched = await Promise.all(items.map(async (t) => {
      const user = t.responsible_user_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [t.responsible_user_id]) : [{}];
      const cb = await this.dataSource.query('SELECT name FROM cashboxes WHERE id = $1', [t.cashbox_id]);
      const article = t.article_id ? await this.dataSource.query('SELECT name FROM transaction_articles WHERE id = $1', [t.article_id]) : [{}];
      return { ...t, user_name: user[0]?.full_name, cashbox_name: cb[0]?.name, article_name: article[0]?.name };
    }));
    return { items: enriched, total, page, limit };
  }

  async getArticles(orgId: string) {
    return this.dataSource.query('SELECT * FROM transaction_articles WHERE organization_id = $1 AND is_active = true ORDER BY name', [orgId]);
  }

  async getPayrollPeriods(orgId: string, query: any) {
    const qb = this.periodRepo.createQueryBuilder('p').where('p.organization_id = :orgId', { orgId });
    if (query.year) qb.andWhere('p.year = :y', { y: query.year });
    if (query.locationId) qb.andWhere('p.location_id = :lid', { lid: query.locationId });
    qb.orderBy('p.year', 'DESC').addOrderBy('p.month', 'DESC');
    return qb.getMany();
  }

  async getPayrollEntries(orgId: string, periodId: string) {
    const period = await this.periodRepo.findOne({ where: { id: periodId, organization_id: orgId } });
    if (!period) throw new NotFoundException('Период не найден');
    const entries = await this.entryRepo.find({ where: { period_id: periodId, organization_id: orgId } });
    const enriched = await Promise.all(entries.map(async (e) => {
      const user = await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [e.user_id]);
      return { ...e, user_name: user[0]?.full_name };
    }));
    return enriched;
  }

  async createPayrollEntry(orgId: string, data: any) {
    const period = await this.periodRepo.findOne({ where: { id: data.period_id, organization_id: orgId } });
    if (!period) throw new NotFoundException('Период не найден');
    const entry = this.entryRepo.create({ ...data, organization_id: orgId });
    return this.entryRepo.save(entry);
  }

  async getKkmDevices(orgId: string) {
    return this.dataSource.query('SELECT * FROM kkm_devices WHERE organization_id = $1', [orgId]);
  }

  async getKkmLicenses(orgId: string) {
    return this.dataSource.query('SELECT kl.*, kd.name as device_name FROM kkm_licenses kl JOIN kkm_devices kd ON kd.id = kl.kkm_device_id WHERE kl.organization_id = $1', [orgId]);
  }

  async getPaymentMethods(orgId: string) {
    return this.dataSource.query('SELECT * FROM payment_methods WHERE organization_id = $1 AND is_active = true', [orgId]);
  }
}
