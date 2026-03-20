import { useEffect, useMemo, useState } from 'react'
import { Space, Card, Button, Table, Row, Col, Statistic, message, Spin, Tag } from 'antd'
import { PlusOutlined, DollarOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface Cashbox {
  id: string
  name: string
  cash_balance: number
  bank_balance: number
}

interface CashTransaction {
  id: string
  posted_at: string
  cashbox_name?: string
  amount: number
  direction: 'in' | 'out'
}

function FinancePage() {
  const { token } = useAuthStore()
  const [cashboxes, setCashboxes] = useState<Cashbox[]>([])
  const [transactions, setTransactions] = useState<CashTransaction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      try {
        const [cbRes, txRes] = await Promise.all([
          fetch(apiUrl('/api/finance/cashboxes'), { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal }),
          fetch(apiUrl('/api/finance/transactions?limit=50'), { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal }),
        ])
        if (!cbRes.ok || !txRes.ok) throw new Error('failed')
        const cbData = await cbRes.json()
        const txData = await txRes.json()
        setCashboxes(Array.isArray(cbData) ? cbData : [])
        setTransactions(txData.items || [])
      } catch (error) {
        if (!controller.signal.aborted) message.error('Не удалось загрузить финансы')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [token])

  const totals = useMemo(() => {
    return cashboxes.reduce(
      (acc, item) => {
        acc.cash += Number(item.cash_balance || 0)
        acc.bank += Number(item.bank_balance || 0)
        return acc
      },
      { cash: 0, bank: 0 },
    )
  }, [cashboxes])

  const cashboxColumns = [
    { title: 'Касса', dataIndex: 'name', key: 'name' },
    { title: 'Наличные', dataIndex: 'cash_balance', key: 'cash_balance', render: (value: number) => `${Number(value || 0).toFixed(2)} ₽` },
    { title: 'На счете', dataIndex: 'bank_balance', key: 'bank_balance', render: (value: number) => `${Number(value || 0).toFixed(2)} ₽` },
  ]

  const transactionColumns = [
    { title: 'Дата', dataIndex: 'posted_at', key: 'posted_at', render: (value: string) => new Date(value).toLocaleString('ru-RU') },
    { title: 'Касса', dataIndex: 'cashbox_name', key: 'cashbox_name' },
    { title: 'Сумма', dataIndex: 'amount', key: 'amount', render: (value: number) => `${Number(value || 0).toFixed(2)} ₽` },
    { title: 'Тип', dataIndex: 'direction', key: 'direction', render: (value: 'in' | 'out') => <Tag color={value === 'in' ? 'green' : 'red'}>{value === 'in' ? 'Приход' : 'Расход'}</Tag> },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <h1>Финансы</h1>

      <Row gutter={16}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Наличные" value={totals.cash} precision={2} prefix={<DollarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="На счете" value={totals.bank} precision={2} prefix={<DollarOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Итого" value={totals.cash + totals.bank} precision={2} prefix={<DollarOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card title="Кассы">
        <Spin spinning={loading}>
          <Table columns={cashboxColumns} dataSource={cashboxes} rowKey="id" pagination={false} />
        </Spin>
      </Card>

      <Card title="Транзакции">
        <Button type="primary" icon={<PlusOutlined />} style={{ marginBottom: '16px' }}>
          Новая операция
        </Button>
        <Spin spinning={loading}>
          <Table columns={transactionColumns} dataSource={transactions} rowKey="id" pagination={{ pageSize: 50 }} />
        </Spin>
      </Card>
    </Space>
  )
}

export default FinancePage
