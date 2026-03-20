import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { UsersModule } from './modules/users/users.module';
import { CounterpartiesModule } from './modules/counterparties/counterparties.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { SalesModule } from './modules/sales/sales.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { FinanceModule } from './modules/finance/finance.module';
import { TelephonyModule } from './modules/telephony/telephony.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SettingsModule } from './modules/settings/settings.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { WebsocketModule } from './websocket/websocket.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../env.config', '../.env'],
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5433'),
      username: process.env.DB_USERNAME || 'mastercrm',
      password: process.env.DB_PASSWORD || 'mastercrm_secret_2024',
      database: process.env.DB_DATABASE || 'mastercrm',
      autoLoadEntities: true,
      synchronize: false,
      logging: process.env.NODE_ENV === 'development' ? ['error'] : false,
    }),
    AuthModule,
    OrganizationsModule,
    UsersModule,
    CounterpartiesModule,
    OrdersModule,
    CatalogModule,
    InventoryModule,
    SalesModule,
    TasksModule,
    AnnouncementsModule,
    FinanceModule,
    TelephonyModule,
    AnalyticsModule,
    SettingsModule,
    DashboardModule,
    WebsocketModule,
  ],
})
export class AppModule {}
