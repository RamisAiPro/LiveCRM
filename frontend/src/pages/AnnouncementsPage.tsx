import { useEffect, useState } from 'react'
import { Space, Card, Table, Button, Input, Modal, Form, message, InputNumber } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

function AnnouncementsPage() {
  const { token, user } = useAuthStore()
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [openCreate, setOpenCreate] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()

  const load = async () => {
    if (!token) return
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      const res = await fetch(apiUrl(`/api/announcements?${params.toString()}`), {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setItems(data.items || [])
    } catch {
      message.error('Не удалось загрузить объявления')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [token, search])

  const create = async () => {
    if (!token) return
    const values = await form.validateFields()
    const res = await fetch(apiUrl('/api/announcements'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...values,
        location_id: values.location_id || user?.defaultLocationId,
      }),
    })
    if (!res.ok) return message.error('Не удалось создать объявление')
    message.success('Объявление создано')
    setOpenCreate(false)
    form.resetFields()
    load()
  }

  const update = async () => {
    if (!token || !editing) return
    const values = await editForm.validateFields()
    const res = await fetch(apiUrl(`/api/announcements/${editing.id}`), {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (!res.ok) return message.error('Не удалось обновить объявление')
    message.success('Объявление обновлено')
    setOpenEdit(false)
    setEditing(null)
    load()
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Объявления</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpenCreate(true)}>Новое объявление</Button>
      </div>
      <Card>
        <Input.Search placeholder="Поиск по названию" style={{ marginBottom: 12 }} allowClear onChange={(e) => setSearch(e.target.value)} />
        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          columns={[
            { title: 'Наименование', dataIndex: 'title', key: 'title' },
            { title: 'Кол-во', dataIndex: 'quantity', key: 'quantity' },
            { title: 'Цена', dataIndex: 'price', key: 'price', render: (v: any) => `${Number(v || 0).toFixed(2)} ₽` },
            { title: 'Фирма', dataIndex: 'company_name_snapshot', key: 'company_name_snapshot' },
            { title: 'Примечание', dataIndex: 'note', key: 'note' },
            {
              title: 'Действия',
              key: 'actions',
              render: (_: any, record: any) => (
                <Button
                  size="small"
                  onClick={() => {
                    setEditing(record)
                    editForm.setFieldsValue({
                      title: record.title,
                      quantity: Number(record.quantity || 0),
                      price: Number(record.price || 0),
                      company_name_snapshot: record.company_name_snapshot,
                      note: record.note,
                    })
                    setOpenEdit(true)
                  }}
                >
                  Изменить
                </Button>
              ),
            },
          ]}
          pagination={{ pageSize: 50 }}
        />
      </Card>
      <Modal open={openCreate} title="Новое объявление" onCancel={() => setOpenCreate(false)} onOk={create}>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Наименование" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="quantity" label="Количество" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="price" label="Цена" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="company_name_snapshot" label="Фирма"><Input /></Form.Item>
          <Form.Item name="note" label="Примечание"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
      <Modal open={openEdit} title="Редактирование объявления" onCancel={() => setOpenEdit(false)} onOk={update}>
        <Form form={editForm} layout="vertical">
          <Form.Item name="title" label="Наименование" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="quantity" label="Количество" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="price" label="Цена" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="company_name_snapshot" label="Фирма"><Input /></Form.Item>
          <Form.Item name="note" label="Примечание"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}

export default AnnouncementsPage
