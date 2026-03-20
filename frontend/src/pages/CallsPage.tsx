import { useEffect, useState } from 'react'
import { Space, Card, Table, Button, Input, Tag, message, Modal, Form, Select } from 'antd'
import { PlusOutlined, PhoneOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

function CallsPage() {
  const { token, user } = useAuthStore()
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedCall, setSelectedCall] = useState<any>(null)
  const [counterpartyName, setCounterpartyName] = useState('')
  const [orderLocation, setOrderLocation] = useState<string | undefined>(user?.defaultLocationId)

  const loadCalls = async () => {
    if (!token) return
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('phone', search.trim())
      const res = await fetch(apiUrl(`/api/calls?${params.toString()}`), {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setItems(data.items || [])
    } catch {
      message.error('Не удалось загрузить звонки')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCalls()
  }, [token, search])

  const createCounterparty = async (call: any) => {
    if (!token) return
    const res = await fetch(apiUrl(`/api/calls/${call.id}/create-counterparty`), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: counterpartyName || undefined }),
    })
    if (!res.ok) return message.error('Не удалось создать контрагента')
    message.success('Контрагент создан/привязан')
    setCounterpartyName('')
    await loadCalls()
  }

  const createOrder = async (call: any) => {
    if (!token || !orderLocation) return message.error('Выберите локацию')
    const res = await fetch(apiUrl(`/api/calls/${call.id}/create-order`), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ location_id: orderLocation }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      return message.error(err.message || 'Не удалось создать заказ')
    }
    message.success('Заказ создан из звонка')
    await loadCalls()
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Звонки</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={async () => {
            if (!token) return
            const res = await fetch(apiUrl('/api/calls'), {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({
                direction: 'in',
                phone_number: '+7 (999) 000-00-00',
                started_at: new Date().toISOString(),
                operator_user_id: user?.id,
              }),
            })
            if (!res.ok) return message.error('Не удалось добавить звонок')
            loadCalls()
          }}
        >
          Новый звонок
        </Button>
      </div>

      <Card>
        <Input.Search placeholder="Поиск по номеру" style={{ marginBottom: 12 }} allowClear onChange={(e) => setSearch(e.target.value)} />
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          columns={[
            { title: 'Время', dataIndex: 'started_at', key: 'started_at', render: (v: string) => new Date(v).toLocaleString('ru-RU') },
            { title: 'Тип', dataIndex: 'direction', key: 'direction', render: (v: string) => <Tag color={v === 'in' ? 'green' : 'blue'}>{v === 'in' ? 'Входящий' : 'Исходящий'}</Tag> },
            { title: 'Телефон', dataIndex: 'phone_number', key: 'phone_number' },
            { title: 'Клиент', dataIndex: 'counterparty_name', key: 'counterparty_name', render: (v: string) => v || '—' },
            { title: 'Заказ', dataIndex: 'service_order_id', key: 'service_order_id', render: (v: string) => v || '—' },
            {
              title: 'Действия',
              key: 'actions',
              render: (_: any, record: any) => (
                <Space>
                  <Button size="small" onClick={() => { setSelectedCall(record); }}>Из звонка</Button>
                  {record.recording_url ? <Button size="small" icon={<PhoneOutlined />} href={record.recording_url} target="_blank">Запись</Button> : null}
                </Space>
              ),
            },
          ]}
          pagination={{ pageSize: 50 }}
        />
      </Card>

      <Modal
        open={!!selectedCall}
        title="Действия по звонку"
        onCancel={() => setSelectedCall(null)}
        footer={null}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <Input placeholder="Имя контрагента (опционально)" value={counterpartyName} onChange={(e) => setCounterpartyName(e.target.value)} />
          <Button type="primary" onClick={() => selectedCall && createCounterparty(selectedCall)}>Создать контрагента</Button>
          <Select
            placeholder="Локация заказа"
            value={orderLocation}
            onChange={setOrderLocation}
            options={(user?.locations || []).map((l: any) => ({ label: l.name, value: l.id }))}
          />
          <Button onClick={() => selectedCall && createOrder(selectedCall)}>Создать заказ</Button>
        </Space>
      </Modal>
    </Space>
  )
}

export default CallsPage
