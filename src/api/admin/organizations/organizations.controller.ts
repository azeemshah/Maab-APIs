import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { UserType } from 'src/enum';
import { CreateOrganizationDto } from 'src/dto/create-organization.dto';
import { Organization } from 'src/schema/organization.schema';
import { UpdateOrganizationDto } from 'src/dto/update-organization.dto';
import { JwtAuthGuard } from 'src/api/auth/guards/jwt-auth.guard';
import { UserTypesGuard } from 'src/api/auth/guards/user_types.guard';
import { UserTypes } from 'src/api/auth/decorators/user_types.decorator';

@Controller('admin/organizations')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@UserTypes(UserType.ADMIN)
export class OrganizationsController {
  constructor(private orgService: OrganizationsService) {}

  @Post()
  async create(@Body() dto: CreateOrganizationDto): Promise<Organization> {
    return this.orgService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateOrgDto: UpdateOrganizationDto,
  ) {
    const organization = await this.orgService.update(
      id,
      updateOrgDto,
    );
    return { message: 'Organization updated successfully', data: organization };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.orgService.findById(id);
  }

  @Get()
  async list(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.orgService.list(Number(page), Number(limit), search);
  }
}
