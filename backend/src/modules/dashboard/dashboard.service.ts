import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(private readonly dataSource: DataSource) {}

  async getSummary(orgId: string, locationId?: string) {
    const where = `o.organization_id = $1 ${locationId ? 'AND o.location_id = $2' : ''}`;
    const params = locationId ? [orgId, locationId] : [orgId];

    const [todayOrders, ordersByStatus, cashboxData] = await Promise.all([
      this.dataSource.query(
        `SELECT COUNT(*) as count FROM service_orders o WHERE ${where} AND DATE(o.received_at) = CURRENT_DATE AND o.deleted_at IS NULL`,
        params,
      ),
      this.dataSource.query(
        `SELECT g.name, g.code, g.color, COUNT(o.id) as count FROM service_orders o 
         JOIN order_statuses s ON s.id = o.current_status_id
         JOIN order_status_groups g ON g.id = s.group_id
         WHERE ${where} AND o.deleted_at IS NULL
         GROUP BY g.id, g.name, g.code, g.color
         ORDER BY g.sort_order`,
        params,
      ),
      this.dataSource.query(
        `SELECT SUM(COALESCE(cash_balance, 0))::DECIMAL as cash, SUM(COALESCE(bank_balance, 0))::DECIMAL as bank
         FROM cashboxes WHERE organization_id = $1 ${locationId ? 'AND location_id = $2' : ''} AND is_active = true`,
        params,
      ),
    ]);

    return {
      todayOrdersCount: parseInt((todayOrders[0]?.count || 0).toString()),
      ordersByStatus: ordersByStatus.map((s) => ({
        name: s.name,
        code: s.code,
        color: s.color,
        count: parseInt((s.count || 0).toString()),
      })),
      cashTotals: {
        cash: parseFloat((cashboxData[0]?.cash || 0).toString()),
        bank: parseFloat((cashboxData[0]?.bank || 0).toString()),
      },
      timestamp: new Date(),
    };
  }

  async getOrdersTimeline(orgId: string, locationId?: string) {
    const where = `organization_id = $1 ${locationId ? 'AND location_id = $2' : ''}`;
    const params = locationId ? [orgId, locationId] : [orgId];

    return this.dataSource.query(
      `SELECT 
        DATE(received_at) as date,
        COUNT(*) as total,
        SUM(CASE WHEN current_status_id IN (SELECT id FROM order_statuses WHERE code = 'new') THEN 1 ELSE 0 END) as new_orders,
        SUM(COALESCE(total_amount, 0)) as revenue
      FROM service_orders
      WHERE ${where} AND deleted_at IS NULL
      GROUP BY DATE(received_at)
      ORDER BY DATE(received_at) DESC
      LIMIT 30`,
      params,
    );
  }
}
