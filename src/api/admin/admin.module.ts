import { Module } from '@nestjs/common';
import { OrganizationsModule } from './organizations/organizations.module';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [OrganizationsModule, PassportModule.register({ defaultStrategy: 'jwt' }),]
})
export class AdminModule {}
