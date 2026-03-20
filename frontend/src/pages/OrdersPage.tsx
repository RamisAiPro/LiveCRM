import { useState, useEffect } from 'react'
import { Table, Button, Space, Card, Input, Tag, Drawer, Form, Select, message, Tabs, Empty, Spin, Timeline, Divider } from 'antd'
import { PlusOutlined, EyeOutlined, PrinterOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface Order {
  id: string
  number: string
  client_name_snapshot: string
  phone_snapshot: string
  current_status_id: string
  status_name: string
  status_color: string
  total_amount: number
  paid_amount: number
  manager_id: string
  master_id: string
  device_type: string
  failure_name: string
  received_at: string
}

interface OrderDetails extends Order {
  line_items: any[]
  events: any[]
  status_history: any[]
  photos: any[]
}

function OrdersPage() {
  const { token } = useAuthStore()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [statusTabs, setStatusTabs] = useState<any>({})
  const [statuses, setStatuses] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [newPhotoUrl, setNewPhotoUrl] = useState('')
  const [newItem, setNewItem] = useState({ name_snapshot: '', quantity: 1, sale_price: 0, discount_amount: 0 })

  useEffect(() => {
    fetchOrders()
  }, [searchText, filterStatus])

  useEffect(() => {
    if (!token) return
    fetch(apiUrl('/api/orders/statuses'), { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setStatuses(Array.isArray(data) ? data : []))
      .catch(() => setStatuses([]))
  }, [token])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchText) params.append('search', searchText)
      if (filterStatus) params.append('statusId', filterStatus)

      const response = await fetch(apiUrl(`/api/orders?${params}`), {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const result = await response.json()
        setOrders(result.items || [])
        
        // группируем по статусам
        const grouped: any = {}
        result.items.forEach((o: Order) => {
          const status = o.status_name || 'Без статуса'
          if (!grouped[status]) grouped[status] = []
          grouped[status].push(o)
        })
        setStatusTabs(grouped)
      }
    } catch (error) {
      message.error('Ошибка загрузки заказов')
    } finally {
      setLoading(false)
    }
  }

  const loadOrderDetails = async (orderId: string) => {
    if (!token) return
    try {
      const res = await fetch(apiUrl(`/api/orders/${orderId}`), {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setOrderDetails(data)
    } catch {
      message.error('Ошибка загрузки карточки заказа')
    }
  }

  const columns = [
    { 
      title: 'Заказ', 
      dataIndex: 'number', 
      key: 'number',
      width: 120,
      render: (text: string) => <a style={{ color: '#1890ff', fontWeight: 'bold' }}>{text}</a>
    },
    { 
      title: 'Статус', 
      dataIndex: 'status_name',
      key: 'status',
      width: 120,
      render: (status: string, record: Order) => (
        <Tag color={record.status_color || 'default'}>{status}</Tag>
      )
    },
    { title: 'Клиент', dataIndex: 'client_name_snapshot', key: 'client_name', width: 150 },
    { title: 'Телефон', dataIndex: 'phone_snapshot', key: 'phone', width: 130 },
    { title: 'Менеджер', dataIndex: 'manager_id', key: 'manager', width: 120 },
    { title: 'Мастер', dataIndex: 'master_id', key: 'master', width: 120 },
    { title: 'Устройство', dataIndex: 'device_type', key: 'device', width: 120 },
    { title: 'Неисправность', dataIndex: 'failure_name', key: 'failure', width: 150 },
    { title: 'Сумма', dataIndex: 'total_amount', key: 'sum', width: 100, render: (n: number) => `${n.toFixed(2)} ₽` },
    {
      title: 'Действия',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_: any, record: Order) => (
        <Space size="small">
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedOrder(record)
              loadOrderDetails(record.id)
              setDrawerVisible(true)
            }}
          />
          <Button type="link" size="small" icon={<PrinterOutlined />} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Заказы</h2>
        <span style={{ color: '#999' }}>Всего: {orders.length}</span>
        <Input.Search 
          placeholder="Поиск по номеру, клиенту..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: '300px' }}
        />
        <Select
          placeholder="Фильтр по статусу"
          style={{ width: '200px' }}
          allowClear
          value={filterStatus || undefined}
          onChange={setFilterStatus}
          options={statuses.map((s) => ({ label: s.name, value: s.id }))}
        />
        <Button type="primary" icon={<PlusOutlined />} style={{ marginLeft: 'auto' }}>
          Новый заказ
        </Button>
      </div>

      <Card 
        style={{ background: '#fff' }}
        bodyStyle={{ padding: '0' }}
      >
        <Spin spinning={loading}>
          {orders.length === 0 ? (
            <Empty description="Заказы не найдены" style={{ padding: '50px' }} />
          ) : (
            <Table
              columns={columns}
              dataSource={orders}
              rowKey="id"
              pagination={{ pageSize: 50, showSizeChanger: true }}
              size="small"
              scroll={{ x: 1200 }}
            />
          )}
        </Spin>
      </Card>

      <Drawer
        title={`Заказ №${selectedOrder?.number}`}
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={700}
      >
        {selectedOrder && (
          <Form layout="vertical">
            <Tabs defaultActiveKey="info" items={[
              {
                key: 'info',
                label: 'Информация о заказе',
                children: (
                  <>
                    <Form.Item label="Статус">
                      <Tag color={selectedOrder.status_color}>{selectedOrder.status_name}</Tag>
                    </Form.Item>
                    <Form.Item label="Тип заказа">
                      <Input value="Впереые" disabled />
                    </Form.Item>
                    <Form.Item label="Клиент">
                      <Input value={selectedOrder.client_name_snapshot} disabled />
                    </Form.Item>
                    <Form.Item label="Телефон">
                      <Input value={selectedOrder.phone_snapshot} disabled />
                    </Form.Item>
                    <Form.Item label="Устройство">
                      <Input value={selectedOrder.device_type} disabled />
                    </Form.Item>
                    <Form.Item label="Неисправность">
                      <Input value={selectedOrder.failure_name} disabled />
                    </Form.Item>
                    <Form.Item label="Менеджер">
                      <Input value={(orderDetails as any)?.manager_name || orderDetails?.manager_id || '---'} disabled />
                    </Form.Item>
                    <Form.Item label="Мастер">
                      <Input value={(orderDetails as any)?.master_name || orderDetails?.master_id || '---'} disabled />
                    </Form.Item>
                    <Form.Item label="Получено">
                      <Input value={new Date(selectedOrder.received_at).toLocaleString('ru-RU')} disabled />
                    </Form.Item>
                  </>
                )
              },
              {
                key: 'items',
                label: 'Работы и материалы',
                children: (
                  <>
                    <Space style={{ marginBottom: 12 }}>
                      <Input placeholder="Наименование" value={newItem.name_snapshot} onChange={(e) => setNewItem({ ...newItem, name_snapshot: e.target.value })} />
                      <Input type="number" placeholder="Кол-во" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value || 1) })} />
                      <Input type="number" placeholder="Цена" value={newItem.sale_price} onChange={(e) => setNewItem({ ...newItem, sale_price: Number(e.target.value || 0) })} />
                      <Button
                        type="primary"
                        onClick={async () => {
                          if (!token || !selectedOrder) return
                          const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}/items`), {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                            body: JSON.stringify(newItem),
                          })
                          if (!res.ok) return message.error('Не удалось добавить строку')
                          message.success('Строка добавлена')
                          setNewItem({ name_snapshot: '', quantity: 1, sale_price: 0, discount_amount: 0 })
                          loadOrderDetails(selectedOrder.id)
                          fetchOrders()
                        }}
                      >
                        Добавить
                      </Button>
                    </Space>
                    <Table
                      columns={[
                        { title: 'Наименование', dataIndex: 'name_snapshot', key: 'name_snapshot' },
                        { title: 'Кол-во', dataIndex: 'quantity', key: 'quantity' },
                        { title: 'Цена', dataIndex: 'sale_price', key: 'sale_price' },
                        { title: 'Сумма', dataIndex: 'total_amount', key: 'total_amount' },
                        {
                          title: '',
                          key: 'actions',
                          render: (_: any, rec: any) => (
                            <Button
                              danger
                              size="small"
                              onClick={async () => {
                                if (!token) return
                                const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}/items/${rec.id}`), {
                                  method: 'DELETE',
                                  headers: { Authorization: `Bearer ${token}` },
                                })
                                if (!res.ok) return message.error('Не удалось удалить строку')
                                loadOrderDetails(selectedOrder.id)
                                fetchOrders()
                              }}
                            >
                              Удалить
                            </Button>
                          ),
                        },
                      ]}
                      dataSource={orderDetails?.line_items || []}
                      rowKey="id"
                      pagination={false}
                      size="small"
                    />
                    <Divider />
                    <div><b>Итого:</b> {Number(orderDetails?.total_amount || 0).toFixed(2)} ₽</div>
                  </>
                )
              },
              {
                key: 'history',
                label: 'История',
                children: (
                  <Timeline
                    items={(orderDetails?.status_history || []).map((h: any) => ({
                      color: h.to_status_color || 'blue',
                      children: `${h.changed_at ? new Date(h.changed_at).toLocaleString('ru-RU') : ''}: ${h.from_status_name || '—'} -> ${h.to_status_name || '—'} (${h.changed_by_name || 'система'})`,
                    }))}
                  />
                ),
              },
              {
                key: 'events',
                label: 'События',
                children: (
                  <>
                    <Space.Compact style={{ width: '100%', marginBottom: 8 }}>
                      <Input placeholder="Комментарий" value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                      <Button
                        type="primary"
                        onClick={async () => {
                          if (!token || !selectedOrder || !newComment.trim()) return
                          const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}/comments`), {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                            body: JSON.stringify({ comment: newComment }),
                          })
                          if (!res.ok) return message.error('Не удалось добавить комментарий')
                          setNewComment('')
                          loadOrderDetails(selectedOrder.id)
                        }}
                      >
                        Добавить
                      </Button>
                    </Space.Compact>
                    <Space.Compact style={{ width: '100%', marginBottom: 8 }}>
                      <Input placeholder="URL фото" value={newPhotoUrl} onChange={(e) => setNewPhotoUrl(e.target.value)} />
                      <Button
                        onClick={async () => {
                          if (!token || !selectedOrder || !newPhotoUrl.trim()) return
                          const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}/photos`), {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                            body: JSON.stringify({ file_url: newPhotoUrl }),
                          })
                          if (!res.ok) return message.error('Не удалось добавить фото')
                          setNewPhotoUrl('')
                          loadOrderDetails(selectedOrder.id)
                        }}
                      >
                        Фото
                      </Button>
                    </Space.Compact>
                    <Timeline
                      items={(orderDetails?.events || []).map((e: any) => ({
                        children: `${new Date(e.happened_at).toLocaleString('ru-RU')}: ${e.event_type}${e.payload_json?.comment ? ` - ${e.payload_json.comment}` : ''}`,
                      }))}
                    />
                  </>
                ),
              }
            ]} />
            
            <Space style={{ marginTop: '20px' }}>
              <Button type="primary">Редактировать</Button>
              <Button
                onClick={async () => {
                  if (!token || !selectedOrder) return
                  const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}`), {
                    method: 'PUT',
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ paid_amount: Number(orderDetails?.total_amount || 0), payment_state: 'paid' }),
                  })
                  if (!res.ok) return message.error('Не удалось отметить оплату')
                  message.success('Оплата отмечена')
                  await loadOrderDetails(selectedOrder.id)
                  await fetchOrders()
                }}
              >
                Отметить оплату
              </Button>
              <Select
                placeholder="Сменить статус"
                style={{ minWidth: 220 }}
                options={statuses.map((s) => ({ label: s.name, value: s.id }))}
                onChange={async (statusId) => {
                  if (!token || !selectedOrder) return
                  const res = await fetch(apiUrl(`/api/orders/${selectedOrder.id}/status`), {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status_id: statusId }),
                  })
                  if (!res.ok) {
                    const err = await res.json().catch(() => ({}))
                    return message.error(err.message || 'Не удалось сменить статус')
                  }
                  await loadOrderDetails(selectedOrder.id)
                  await fetchOrders()
                }}
              />
              <Button icon={<PrinterOutlined />}>Печать</Button>
              <Button danger>Отменить</Button>
            </Space>
          </Form>
        )}
      </Drawer>
    </div>
  )
}

export default OrdersPage
