import { useEffect, useState } from 'react'
import { Space, Card, Button, Table, Input, Tag, message, Spin } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface Counterparty {
  id: string
  display_name: string
  phone_primary: string
  email_primary?: string
  counterparty_type_id?: string
}

function CounterpartiesPage() {
  const { token } = useAuthStore()
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<Counterparty[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()

    const load = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (search.trim()) params.set('search', search.trim())
        const res = await fetch(apiUrl(`/api/counterparties?${params.toString()}`), {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('failed')
        const data = await res.json()
        setItems(data.items || [])
      } catch (error) {
        if (!controller.signal.aborted) {
          message.error('Не удалось загрузить контрагентов')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [search, token])

  const columns = [
    { title: 'Имя', dataIndex: 'display_name', key: 'display_name' },
    { title: 'Телефон', dataIndex: 'phone_primary', key: 'phone_primary' },
    { title: 'Email', dataIndex: 'email_primary', key: 'email_primary' },
    { title: 'Тип', dataIndex: 'counterparty_type_id', key: 'counterparty_type_id', render: (text: string) => <Tag>{text || '—'}</Tag> },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Контрагенты</h1>
        <Button type="primary" icon={<PlusOutlined />}>Новый контрагент</Button>
      </div>

      <Card>
        <Input.Search
          placeholder="Поиск по имени или телефону"
          style={{ marginBottom: '16px' }}
          allowClear
          onSearch={(value) => setSearch(value)}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Spin spinning={loading}>
          <Table columns={columns} dataSource={items} rowKey="id" pagination={{ pageSize: 50 }} />
        </Spin>
      </Card>
    </Space>
  )
}

export default CounterpartiesPage
