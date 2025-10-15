import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import { getUploadPath } from 'src/config/upload-paths';
import { User } from 'src/schema/user.schema';
import { ConfigService } from '@nestjs/config';

const cfg = new ConfigService();

export function renderTemplate(templateName: string, context: any): string {
  const basePath = path.join(process.cwd(), 'dist', 'templates');

  const filePath = path.join(basePath, `${templateName}.hbs`);

  if (!fs.existsSync(filePath)) {
      throw new Error(`Template not found: ${filePath}`);
  }
  
  const source = fs.readFileSync(filePath, 'utf-8');
  const template = handlebars.compile(source);
  return template(context);
}

export const getAvatarUrl = (user: User): string => {
    if (user.avatar) {
        return `${cfg.get('BACKEND_URL')}/${getUploadPath('avatars')}/${user.avatar}`;
    }
    return `https://placehold.co/400x400?text=${user.first_name.charAt(0)}${user.last_name ? user.last_name.charAt(0) : ''}`;
};