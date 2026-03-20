import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Space, Button, message, Spin } from 'antd'
import { FileTextOutlined, DollarOutlined, TeamOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface DashboardData {
  today_orders: number
  status_groups: Array<{ code: string; name: string; color: string; cnt: number }>
  cash_total: number
  period_revenue: number
}

function DashboardPage() {
  const { user, token } = useAuthStore()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token || !user) return

    const fetchDashboard = async () => {
      try {
        const response = await fetch(apiUrl('/api/dashboard/summary'), {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.ok) {
          const result = await response.json()
          setData(result)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
        message.error('Ошибка загрузки данных')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [token, user])

  const statusColumns = [
    { title: 'Статус', dataIndex: 'name', key: 'name' },
    { title: 'Количество', dataIndex: 'cnt', key: 'cnt' },
  ]

  if (loading) return <Spin fullscreen />

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <h1>Главная панель</h1>
      
      <Row gutter={16}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Заказов сегодня"
              value={data?.today_orders || 0}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="В кассе"
              value={data?.cash_total || 0}
              prefix={<DollarOutlined />}
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Выручка в месяце"
              value={data?.period_revenue || 0}
              prefix={<DollarOutlined />}
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Компания"
              value={user?.organizationName || 'N/A'}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Статусы заказов">
        <Table
          columns={statusColumns}
          dataSource={data?.status_groups?.map((g, i) => ({ ...g, key: i }))}
          pagination={false}
        />
      </Card>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Card title="Быстрые ссылки">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button type="primary" block href="/orders">Перейти к заказам</Button>
              <Button block href="/sales">Открыть POS</Button>
              <Button block href="/counterparties">Управление контрагентами</Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card title="Информация">
            <p>Версия: 1.0.0</p>
            <p>Организация: {user?.organizationName}</p>
            <p>E-mail: {user?.email}</p>
          </Card>
        </Col>
      </Row>
    </Space>
  )
}

export default DashboardPage
