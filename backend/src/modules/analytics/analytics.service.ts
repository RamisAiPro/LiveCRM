import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AnalyticsService {
  constructor(private dataSource: DataSource) {}

  async getOrdersReport(orgId: string, query: any) {
    const conditions = ['so.organization_id = $1', 'so.deleted_at IS NULL'];
    const params: any[] = [orgId];
    let idx = 2;
    if (query.dateFrom) { conditions.push(`so.received_at >= $${idx}`); params.push(query.dateFrom); idx++; }
    if (query.dateTo) { conditions.push(`so.received_at <= $${idx}`); params.push(query.dateTo); idx++; }
    if (query.locationId) { conditions.push(`so.location_id = $${idx}`); params.push(query.locationId); idx++; }
    if (query.statusId) { conditions.push(`so.current_status_id = $${idx}`); params.push(query.statusId); idx++; }

    const where = conditions.join(' AND ');
    const summary = await this.dataSource.query(`
      SELECT COUNT(*) as total_orders, COALESCE(SUM(so.total_amount),0) as total_revenue,
      COALESCE(AVG(so.total_amount),0) as avg_check, COALESCE(SUM(so.paid_amount),0) as total_paid
      FROM service_orders so WHERE ${where}`, params);

    const byStatus = await this.dataSource.query(`
      SELECT os.name, os.color, COUNT(*) as cnt FROM service_orders so
      JOIN order_statuses os ON os.id = so.current_status_id
      WHERE ${where} GROUP BY os.name, os.color ORDER BY cnt DESC`, params);

    const byManager = await this.dataSource.query(`
      SELECT u.full_name, COUNT(*) as cnt, COALESCE(SUM(so.total_amount),0) as revenue
      FROM service_orders so LEFT JOIN users u ON u.id = so.manager_id
      WHERE ${where} GROUP BY u.full_name ORDER BY cnt DESC`, params);

    return { summary: summary[0], by_status: byStatus, by_manager: byManager };
  }

  async getSalesReport(orgId: string, query: any) {
    const conditions = ['sr.organization_id = $1', 'sr.deleted_at IS NULL', "sr.status = 'closed'"];
    const params: any[] = [orgId];
    let idx = 2;
    if (query.dateFrom) { conditions.push(`sr.closed_at >= $${idx}`); params.push(query.dateFrom); idx++; }
    if (query.dateTo) { conditions.push(`sr.closed_at <= $${idx}`); params.push(query.dateTo); idx++; }
    const where = conditions.join(' AND ');

    const summary = await this.dataSource.query(`
      SELECT COUNT(*) as total_receipts, COALESCE(SUM(sr.total_amount),0) as total_revenue,
      COALESCE(AVG(sr.total_amount),0) as avg_check
      FROM sales_receipts sr WHERE ${where}`, params);
    return { summary: summary[0] };
  }

  async getProductsReport(orgId: string, query: any) {
    const results = await this.dataSource.query(`
      SELECT src.name, src.sku, SUM(src.total_qty) as total_qty, SUM(src.total_revenue) as total_revenue,
             SUM(src.total_cost) as total_cost, SUM(src.total_revenue - src.total_cost) as profit
      FROM (
        SELECT p.name, p.sku, SUM(sri.quantity) as total_qty, SUM(sri.total_amount) as total_revenue, SUM(sri.cost_amount) as total_cost
        FROM sales_receipt_items sri
        JOIN products p ON p.id = sri.product_id
        JOIN sales_receipts sr ON sr.id = sri.sales_receipt_id
        WHERE sr.organization_id = $1 AND sr.status = 'closed' AND sr.deleted_at IS NULL
        GROUP BY p.name, p.sku
        UNION ALL
        SELECT COALESCE(oli.name_snapshot, 'Работа'), COALESCE(oli.sku_snapshot, 'service'),
               SUM(oli.quantity), SUM(oli.total_amount), SUM(oli.cost_amount)
        FROM order_line_items oli
        JOIN service_orders so ON so.id = oli.service_order_id
        WHERE so.organization_id = $1 AND so.deleted_at IS NULL
        GROUP BY COALESCE(oli.name_snapshot, 'Работа'), COALESCE(oli.sku_snapshot, 'service')
      ) src
      GROUP BY src.name, src.sku
      ORDER BY total_revenue DESC
      LIMIT 100`, [orgId]);
    return results;
  }

  async getDebtsReport(orgId: string, query: any) {
    const mode = query.mode || 'they_owe_us';
    if (mode === 'they_owe_us') {
      return this.dataSource.query(`
        SELECT c.display_name, c.phone_primary, SUM(so.total_amount - so.paid_amount) as debt
        FROM service_orders so JOIN counterparties c ON c.id = so.counterparty_id
        WHERE so.organization_id = $1 AND so.deleted_at IS NULL AND so.total_amount > so.paid_amount
        GROUP BY c.id, c.display_name, c.phone_primary HAVING SUM(so.total_amount - so.paid_amount) > 0
        ORDER BY debt DESC`, [orgId]);
    }
    return [];
  }

  async getTimeControlReport(orgId: string, query: any) {
    const results = await this.dataSource.query(`
      SELECT so.number, so.client_name_snapshot,
      MIN(osh.changed_at) as first_status_at, MAX(osh.changed_at) as last_status_at,
      EXTRACT(EPOCH FROM (MAX(osh.changed_at) - MIN(osh.changed_at))) as total_seconds
      FROM order_status_history osh JOIN service_orders so ON so.id = osh.service_order_id
      WHERE so.organization_id = $1 AND so.deleted_at IS NULL
      GROUP BY so.id, so.number, so.client_name_snapshot
      ORDER BY total_seconds DESC LIMIT 100`, [orgId]);
    
    const avgTime = await this.dataSource.query(`
      SELECT AVG(EXTRACT(EPOCH FROM (sub.last_at - sub.first_at))) as avg_seconds FROM (
        SELECT MIN(osh.changed_at) as first_at, MAX(osh.changed_at) as last_at
        FROM order_status_history osh JOIN service_orders so ON so.id = osh.service_order_id
        WHERE so.organization_id = $1 AND so.is_closed = true GROUP BY so.id
      ) sub`, [orgId]);
    return { orders: results, avg_repair_seconds: avgTime[0]?.avg_seconds || 0 };
  }

  async getAdReport(orgId: string, query: any) {
    const results = await this.dataSource.query(`
      SELECT ads.name as source_name, COUNT(so.id) as order_count,
      COALESCE(SUM(so.total_amount),0) as revenue,
      COALESCE(SUM(so.total_amount) - SUM(COALESCE((SELECT SUM(oli.cost_amount) FROM order_line_items oli WHERE oli.service_order_id = so.id),0)),0) as gross_profit
      FROM service_orders so LEFT JOIN ad_sources ads ON ads.id = so.ad_source_id
      WHERE so.organization_id = $1 AND so.deleted_at IS NULL
      GROUP BY ads.name ORDER BY order_count DESC`, [orgId]);
    const total = results.reduce((s: number, r: any) => s + parseInt(r.order_count), 0);
    return results.map((r: any) => ({ ...r, percent: total > 0 ? ((parseInt(r.order_count) / total) * 100).toFixed(1) : 0 }));
  }

  async getCallsReport(orgId: string, query: any) {
    const conditions = ['cl.organization_id = $1'];
    const params: any[] = [orgId];
    let idx = 2;
    if (query.dateFrom) { conditions.push(`cl.started_at >= $${idx}`); params.push(query.dateFrom); idx++; }
    if (query.dateTo) { conditions.push(`cl.started_at <= $${idx}`); params.push(query.dateTo); idx++; }
    if (query.direction) { conditions.push(`cl.direction = $${idx}`); params.push(query.direction); idx++; }
    const where = conditions.join(' AND ');
    const summary = await this.dataSource.query(
      `SELECT COUNT(*)::int as total_calls,
              COALESCE(AVG(cl.duration_sec), 0) as avg_duration_sec,
              SUM(CASE WHEN cl.direction = 'in' THEN 1 ELSE 0 END)::int as incoming_calls,
              SUM(CASE WHEN cl.direction = 'out' THEN 1 ELSE 0 END)::int as outgoing_calls
       FROM call_logs cl WHERE ${where}`,
      params,
    );
    const byResult = await this.dataSource.query(
      `SELECT COALESCE(cl.result, 'Без результата') as name, COUNT(*)::int as value
       FROM call_logs cl WHERE ${where}
       GROUP BY COALESCE(cl.result, 'Без результата')
       ORDER BY value DESC`,
      params,
    );
    return { summary: summary[0], by_result: byResult };
  }

  async getDashboardSummary(orgId: string, locationId?: string) {
    const soConditions = ['so.organization_id = $1', 'so.deleted_at IS NULL'];
    const soParams: any[] = [orgId];
    const soWithDateConditions = ['so.organization_id = $1', 'so.deleted_at IS NULL', 'DATE(so.received_at) = $2'];
    const soWithDateParams: any[] = [orgId];
    const today = new Date().toISOString().split('T')[0];
    soWithDateParams.push(today);
    if (locationId) {
      soConditions.push(`so.location_id = $${soParams.length + 1}`);
      soParams.push(locationId);
      soWithDateConditions.push(`so.location_id = $${soWithDateParams.length + 1}`);
      soWithDateParams.push(locationId);
    }

    const todayOrders = await this.dataSource.query(`
      SELECT COUNT(*) as cnt FROM service_orders so
      WHERE ${soWithDateConditions.join(' AND ')}`, soWithDateParams);

    const statusGroupQuery = `
      SELECT osg.code, osg.name, osg.color, COUNT(so.id) as cnt
      FROM order_status_groups osg
      LEFT JOIN order_statuses os ON os.group_id = osg.id AND os.organization_id = $1
      LEFT JOIN service_orders so ON so.current_status_id = os.id AND so.deleted_at IS NULL${locationId ? ' AND so.location_id = $2' : ''}
      WHERE osg.organization_id = $1
      GROUP BY osg.id, osg.code, osg.name, osg.color ORDER BY osg.sort_order`;
    const statusGroups = await this.dataSource.query(statusGroupQuery, locationId ? [orgId, locationId] : [orgId]);

    const cashTotal = await this.dataSource.query(`
      SELECT COALESCE(SUM(cb.cash_balance + cb.bank_balance),0) as total
      FROM cashboxes cb WHERE cb.organization_id = $1 AND cb.is_active = true`, [orgId]);

    const periodRevenue = await this.dataSource.query(`
      SELECT COALESCE(SUM(so.total_amount),0) as revenue FROM service_orders so
      WHERE ${soConditions.join(' AND ')}
      AND DATE(so.received_at) >= date_trunc('month', CURRENT_DATE)`, soParams);

    return {
      today_orders: parseInt(todayOrders[0]?.cnt || '0'),
      status_groups: statusGroups,
      cash_total: parseFloat(cashTotal[0]?.total || '0'),
      period_revenue: parseFloat(periodRevenue[0]?.revenue || '0'),
    };
  }
}
