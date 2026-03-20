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

const databaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const databaseHost = process.env.DB_HOST || process.env.POSTGRES_HOST || 'localhost';
const databasePort = parseInt(process.env.DB_PORT || process.env.POSTGRES_PORT || '5433');
const databaseUsername = process.env.DB_USERNAME || process.env.POSTGRES_USER || 'mastercrm';
const databasePassword =
  process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'mastercrm_secret_2024';
const databaseName = process.env.DB_DATABASE || process.env.POSTGRES_DATABASE || 'mastercrm';
const useSsl =
  ['1', 'true', 'yes'].includes((process.env.DB_SSL || process.env.POSTGRES_SSL || '').toLowerCase()) ||
  /supabase\.co|pooler\.supabase\.com/i.test(`${databaseUrl ?? ''} ${databaseHost}`);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../env.config', '../.env'],
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(databaseUrl
        ? { url: databaseUrl }
        : {
            host: databaseHost,
            port: databasePort,
            username: databaseUsername,
            password: databasePassword,
            database: databaseName,
          }),
      ssl: useSsl ? { rejectUnauthorized: false } : false,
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
