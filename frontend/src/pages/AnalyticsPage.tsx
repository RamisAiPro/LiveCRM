import { useMemo, useState } from 'react'
import { Space, Card, Button, Table, Select, DatePicker, Row, Col, Statistic, message } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

type ReportType = 'orders' | 'sales' | 'products' | 'debts' | 'time-control' | 'advertising' | 'calls'

function AnalyticsPage() {
  const { token } = useAuthStore()
  const [reportType, setReportType] = useState<ReportType>('orders')
  const [range, setRange] = useState<any>(null)
  const [rows, setRows] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const loadReport = async () => {
    if (!token) return
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (range?.[0]) params.set('dateFrom', range[0].toISOString())
      if (range?.[1]) params.set('dateTo', range[1].toISOString())
      const res = await fetch(apiUrl(`/api/reports/${reportType}?${params.toString()}`), {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      if (reportType === 'orders') {
        setSummary(data.summary || null)
        setRows(data.by_status || [])
      } else if (reportType === 'sales') {
        setSummary(data.summary || null)
        setRows([])
      } else if (reportType === 'time-control') {
        setSummary({ avg_check: 0, total_orders: data.orders?.length || 0, total_revenue: data.avg_repair_seconds || 0 })
        setRows(data.orders || [])
      } else if (reportType === 'calls') {
        setSummary({
          total_orders: data.summary?.total_calls || 0,
          total_revenue: data.summary?.avg_duration_sec || 0,
          avg_check: data.summary?.incoming_calls || 0,
          total_paid: data.summary?.outgoing_calls || 0,
        })
        setRows(data.by_result || [])
      } else {
        setSummary(null)
        setRows(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      message.error('Не удалось построить отчет')
    } finally {
      setLoading(false)
    }
  }

  const reportColumns = [
    { title: 'Название', dataIndex: 'name', key: 'name' },
    { title: 'Значение', dataIndex: 'value', key: 'value' },
  ]

  const mappedRows = useMemo(() => {
    if (reportType === 'orders') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.name, value: item.cnt }))
    }
    if (reportType === 'products') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.name, value: `${item.total_revenue} ₽` }))
    }
    if (reportType === 'debts') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.display_name, value: `${item.debt} ₽` }))
    }
    if (reportType === 'time-control') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.number, value: `${Math.round((item.total_seconds || 0) / 3600)} ч` }))
    }
    if (reportType === 'advertising') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.source_name || 'Без источника', value: `${item.order_count} / ${item.revenue} ₽` }))
    }
    if (reportType === 'calls') {
      return rows.map((item: any, idx: number) => ({ key: idx, name: item.name, value: item.value }))
    }
    return rows.map((item: any, idx: number) => ({ key: idx, name: item.name || `Строка ${idx + 1}`, value: item.value ?? '-' }))
  }, [reportType, rows])

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Аналитика и отчеты</h1>
        <Button type="primary" icon={<DownloadOutlined />}>Экспортировать</Button>
      </div>

      <Card>
        <Space style={{ marginBottom: '16px' }}>
          <Select
            placeholder="Выберите отчет"
            style={{ width: 200 }}
            value={reportType}
            onChange={(value) => setReportType(value)}
            options={[
            { label: 'Отчет по заказам', value: 'orders' },
            { label: 'Отчет по продажам', value: 'sales' },
            { label: 'Анализ товаров', value: 'products' },
            { label: 'Долги', value: 'debts' },
            { label: 'Контроль сроков', value: 'time-control' },
            { label: 'Реклама', value: 'advertising' },
            { label: 'Звонки', value: 'calls' },
          ]}
          />
          <DatePicker.RangePicker value={range} onChange={(value) => setRange(value)} />
          <Button type="primary" loading={loading} onClick={loadReport}>Построить</Button>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Заказов" value={Number(summary?.total_orders || summary?.total_receipts || 0)} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Выручка" value={Number(summary?.total_revenue || 0)} precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Средний чек" value={Number(summary?.avg_check || 0)} precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Валовая прибыль" value={Number(summary?.total_paid || 0)} precision={2} />
          </Card>
        </Col>
      </Row>

      <Card title="Результаты">
        <Table columns={reportColumns} dataSource={mappedRows} pagination={false} loading={loading} />
      </Card>
    </Space>
  )
}

export default AnalyticsPage
