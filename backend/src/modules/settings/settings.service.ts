import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotificationEntity } from './notification.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(NotificationEntity) private notifRepo: Repository<NotificationEntity>,
    private dataSource: DataSource,
  ) {}

  async getNotifications(userId: string) {
    return this.notifRepo.find({ where: { user_id: userId }, order: { created_at: 'DESC' }, take: 50 });
  }

  async markNotificationRead(userId: string, id: string) {
    await this.notifRepo.update({ id, user_id: userId }, { is_read: true });
    return { success: true };
  }

  async getThemes(orgId: string) {
    return this.dataSource.query('SELECT * FROM ui_themes WHERE organization_id = $1 OR organization_id IS NULL ORDER BY name', [orgId]);
  }

  async getUserPreferences(userId: string) {
    const pref = await this.dataSource.query('SELECT * FROM user_ui_preferences WHERE user_id = $1', [userId]);
    return pref[0] || { menu_position: 'left', font_scale: 1, auto_theme: false, compact_mode: false };
  }

  async updateUserPreferences(userId: string, data: any) {
    const existing = await this.dataSource.query('SELECT id FROM user_ui_preferences WHERE user_id = $1', [userId]);
    if (existing.length > 0) {
      await this.dataSource.query('UPDATE user_ui_preferences SET theme_id = $2, menu_position = $3, font_scale = $4, auto_theme = $5, compact_mode = $6 WHERE user_id = $1',
        [userId, data.theme_id, data.menu_position || 'left', data.font_scale || 1, data.auto_theme || false, data.compact_mode || false]);
    } else {
      await this.dataSource.query('INSERT INTO user_ui_preferences (user_id, theme_id, menu_position, font_scale, auto_theme, compact_mode) VALUES ($1, $2, $3, $4, $5, $6)',
        [userId, data.theme_id, data.menu_position || 'left', data.font_scale || 1, data.auto_theme || false, data.compact_mode || false]);
    }
    return this.getUserPreferences(userId);
  }
}
