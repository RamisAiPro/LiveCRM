import { useEffect, useState } from 'react'
import { Space, Card, Button, Table, Tag, message, Spin } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/authStore'
import { apiUrl } from '../api/api'

interface TaskItem {
  id: string
  title: string
  assignee_name?: string
  due_at?: string
  status_info?: {
    name?: string
    color?: string
  }
}

function TasksPage() {
  const { token } = useAuthStore()
  const [items, setItems] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch(apiUrl('/api/tasks'), {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        if (!res.ok) throw new Error('failed')
        const data = await res.json()
        setItems(Array.isArray(data) ? data : [])
      } catch (error) {
        if (!controller.signal.aborted) {
          message.error('Не удалось загрузить задачи')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [token])

  const columns = [
    { title: 'Название', dataIndex: 'title', key: 'title' },
    { title: 'Исполнитель', dataIndex: 'assignee_name', key: 'assignee_name' },
    { title: 'Срок', dataIndex: 'due_at', key: 'due_at', render: (value: string) => (value ? new Date(value).toLocaleString('ru-RU') : '—') },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: TaskItem) => <Tag color={record.status_info?.color || 'default'}>{record.status_info?.name || '—'}</Tag>,
    },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Задачи (Kanban)</h1>
        <Button type="primary" icon={<PlusOutlined />}>Новая задача</Button>
      </div>

      <Card>
        <Spin spinning={loading}>
          <Table columns={columns} dataSource={items} rowKey="id" pagination={{ pageSize: 50 }} />
        </Spin>
      </Card>
    </Space>
  )
}

export default TasksPage
