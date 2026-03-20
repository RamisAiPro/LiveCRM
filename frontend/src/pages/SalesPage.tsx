import { useEffect, useState } from 'react'
import { Space, Card, Button, Table, Input, message, Spin, Tag } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface SalesReceipt {
  id: string
  number: string
  status: string
  total_amount: number
  created_at: string
  closed_at?: string
}

function SalesPage() {
  const { token } = useAuthStore()
  const [items, setItems] = useState<SalesReceipt[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (search.trim()) params.set('status', search.trim())
        const res = await fetch(apiUrl(`/api/sales/receipts?${params.toString()}`), {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('failed')
        const data = await res.json()
        setItems(data.items || [])
      } catch (error) {
        if (!controller.signal.aborted) message.error('Не удалось загрузить продажи')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [token, search])

  const columns = [
    { title: 'Номер чека', dataIndex: 'number', key: 'number' },
    { title: 'Статус', dataIndex: 'status', key: 'status', render: (status: string) => <Tag>{status}</Tag> },
    { title: 'Дата', dataIndex: 'closed_at', key: 'closed_at', render: (value: string) => value ? new Date(value).toLocaleString('ru-RU') : '—' },
    { title: 'Сумма', dataIndex: 'total_amount', key: 'total_amount', render: (value: number) => `${Number(value || 0).toFixed(2)} ₽` },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Продажи (POS)</h1>
        <Button type="primary" icon={<PlusOutlined />}>Новый чек</Button>
      </div>

      <Card>
        <Input.Search placeholder="Фильтр по статусу (например, closed)" style={{ marginBottom: '16px' }} allowClear onChange={(e) => setSearch(e.target.value)} />
        <Spin spinning={loading}>
          <Table columns={columns} dataSource={items} rowKey="id" pagination={{ pageSize: 50 }} />
        </Spin>
      </Card>
    </Space>
  )
}

export default SalesPage
