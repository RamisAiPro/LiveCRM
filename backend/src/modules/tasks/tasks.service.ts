import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, IsNull } from 'typeorm';
import { TaskEntity } from './task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity) private repo: Repository<TaskEntity>,
    private dataSource: DataSource,
  ) {}

  async findAll(orgId: string, query: any) {
    const qb = this.repo.createQueryBuilder('t')
      .where('t.organization_id = :orgId', { orgId })
      .andWhere('t.deleted_at IS NULL');
    if (query.statusId) qb.andWhere('t.status_id = :sid', { sid: query.statusId });
    if (query.assigneeId) qb.andWhere('t.assignee_id = :aid', { aid: query.assigneeId });
    qb.orderBy('t.sort_order', 'ASC').addOrderBy('t.created_at', 'DESC');
    const items = await qb.getMany();
    const enriched = await Promise.all(items.map(async (t) => {
      const assignee = t.assignee_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [t.assignee_id]) : [{}];
      const author = t.author_id ? await this.dataSource.query('SELECT full_name FROM users WHERE id = $1', [t.author_id]) : [{}];
      const statusInfo = t.status_id ? await this.dataSource.query('SELECT * FROM task_statuses WHERE id = $1', [t.status_id]) : [{}];
      const watchers = await this.dataSource.query('SELECT u.id, u.full_name FROM task_watchers tw JOIN users u ON u.id = tw.user_id WHERE tw.task_id = $1', [t.id]);
      return { ...t, assignee_name: assignee[0]?.full_name, author_name: author[0]?.full_name, status_info: statusInfo[0], watchers };
    }));
    return enriched;
  }

  async getKanban(orgId: string) {
    const statuses = await this.dataSource.query('SELECT * FROM task_statuses WHERE organization_id = $1 ORDER BY sort_order', [orgId]);
    const result: any[] = [];
    for (const s of statuses) {
      const tasks = await this.findAll(orgId, { statusId: s.id });
      result.push({ ...s, tasks });
    }
    return result;
  }

  async create(orgId: string, data: any, userId: string) {
    const defaultStatus = await this.dataSource.query("SELECT id FROM task_statuses WHERE organization_id = $1 AND code = 'new' LIMIT 1", [orgId]);
    const task = this.repo.create({
      organization_id: orgId,
      status_id: data.status_id || defaultStatus[0]?.id,
      author_id: userId,
      ...data,
    }) as unknown as TaskEntity;
    const saved = await this.repo.save(task);
    if (data.watcher_ids && Array.isArray(data.watcher_ids)) {
      for (const wid of data.watcher_ids) {
        await this.dataSource.query('INSERT INTO task_watchers (task_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [saved.id, wid]);
      }
    }
    return saved;
  }

  async update(orgId: string, id: string, data: Partial<TaskEntity>) {
    const task = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!task) throw new NotFoundException();
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id, organization_id: orgId } });
  }

  async updateStatus(orgId: string, id: string, statusId: string) {
    const task = await this.repo.findOne({ where: { id, organization_id: orgId, deleted_at: IsNull() } });
    if (!task) throw new NotFoundException();
    await this.repo.update(id, { status_id: statusId });
    return this.repo.findOne({ where: { id, organization_id: orgId } });
  }

  async getStatuses(orgId: string) {
    return this.dataSource.query('SELECT * FROM task_statuses WHERE organization_id = $1 ORDER BY sort_order', [orgId]);
  }
}
