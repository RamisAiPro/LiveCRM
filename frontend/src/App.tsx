import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Tooltip, theme } from 'antd'
import { 
  LogoutOutlined, 
  DashboardOutlined,
  ShoppingOutlined,
  SwapOutlined,
  TeamOutlined,
  CheckSquareOutlined,
  DollarOutlined,
  BarChartOutlined,
  PhoneOutlined,
  NotificationOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons'
import { useAuthStore } from './stores/authStore'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import OrdersPage from './pages/OrdersPage'
import SalesPage from './pages/SalesPage'
import CounterpartiesPage from './pages/CounterpartiesPage'
import TasksPage from './pages/TasksPage'
import FinancePage from './pages/FinancePage'
import AnalyticsPage from './pages/AnalyticsPage'
import CallsPage from './pages/CallsPage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import './App.css'

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { logout, user } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const menuItems = [
    { 
      label: 'Дашборд', 
      key: '/dashboard',
      icon: <DashboardOutlined />,
    },
    { 
      label: 'Заказы', 
      key: '/orders',
      icon: <ShoppingOutlined />,
    },
    { 
      label: 'Продажи', 
      key: '/sales',
      icon: <SwapOutlined />,
    },
    { 
      label: 'Контрагенты', 
      key: '/counterparties',
      icon: <TeamOutlined />,
    },
    { 
      label: 'Задачи', 
      key: '/tasks',
      icon: <CheckSquareOutlined />,
    },
    { 
      label: 'Финансы', 
      key: '/finance',
      icon: <DollarOutlined />,
    },
    { 
      label: 'Аналитика', 
      key: '/analytics',
      icon: <BarChartOutlined />,
    },
    {
      label: 'Звонки',
      key: '/calls',
      icon: <PhoneOutlined />,
    },
    {
      label: 'Объявления',
      key: '/announcements',
      icon: <NotificationOutlined />,
    },
  ]

  const handleMenuClick = (key: string) => {
    navigate(key)
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={250}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: '#001529',
          zIndex: 100,
          overflowY: 'auto',
        }}
      >
        <div style={{ 
          padding: '16px', 
          color: '#fff', 
          fontSize: '18px', 
          fontWeight: 'bold',
          textAlign: collapsed ? 'center' : 'left',
          borderBottom: '1px solid #30363d'
        }}>
          {collapsed ? 'CR' : 'MasterCRM'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          onClick={(e) => handleMenuClick(e.key)}
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ borderRight: 'none' }}
        />
      </Layout.Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'all 0.15s' }}>
        <Layout.Header
          style={{
            background: '#fff',
            padding: '0 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0',
            height: 64,
            position: 'sticky',
            top: 0,
            zIndex: 99,
          }}
        >
          <Tooltip title={collapsed ? 'Развернуть' : 'Свернуть'}>
            <Button 
              type="text" 
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
            />
          </Tooltip>
          <span style={{ marginLeft: 'auto', color: '#666' }}>{user?.email}</span>
          <Button 
            type="text"
            icon={<LogoutOutlined />} 
            onClick={logout}
            title="Выход"
          />
        </Layout.Header>

        <Layout.Content
          style={{
            padding: '24px',
            background: '#fafafa',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          {children}
        </Layout.Content>
      </Layout>
    </Layout>
  )
}

export default function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <AppLayout>
                <Routes>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/sales" element={<SalesPage />} />
                  <Route path="/counterparties" element={<CounterpartiesPage />} />
                  <Route path="/tasks" element={<TasksPage />} />
                  <Route path="/finance" element={<FinancePage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/calls" element={<CallsPage />} />
                  <Route path="/announcements" element={<AnnouncementsPage />} />
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </AppLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  )
}
