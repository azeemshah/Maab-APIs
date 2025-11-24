import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateOrganizationDto } from 'src/dto/create-organization.dto';
import { UpdateOrganizationDto } from 'src/dto/update-organization.dto';
import { UserType } from 'src/enum';
import {
  Organization,
  OrganizationDocument,
} from 'src/schema/organization.schema';
import { User } from 'src/schema/user.schema';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization.name)
    private orgModel: Model<OrganizationDocument>,
    @InjectModel(User.name) private userModel: Model<User>,
    private cfg: ConfigService,
  ) {}

  async create(createOrgDto: CreateOrganizationDto): Promise<Organization> {
    const exists = await this.orgModel.findOne({ name: createOrgDto.name });
    if (exists) {
      throw new BadRequestException({
        message: 'The given data was invalid.',
        errors: {
          name: ['Organization with this name already exists'],
        },
      });
    }

    const user = await this.userModel.findOne({ email: createOrgDto.email });
    if (user) {
      throw new BadRequestException({
        message: 'The given data was invalid.',
        errors: {
          email: ['User with this email already exists'],
        },
      });
    }

    const org = new this.orgModel({
      name: createOrgDto.name,
      detail: createOrgDto.detail,
      address: createOrgDto.address,
    });

    await org.save();

    const saltRounds = Number(this.cfg.get('BCRYPT_SALT_ROUNDS') ?? 12);
    const hashedPassword = await bcrypt.hash(createOrgDto.password, saltRounds);

    const orgUser = new this.userModel({
      first_name: createOrgDto.first_name,
      last_name: createOrgDto.last_name,
      email: createOrgDto.email,
      password: hashedPassword,
      organization: org._id,
      user_type: UserType.ORGANIZATION,
      is_active: true,
    });

    await orgUser.save();

    return org;
  }

  async update(id: string, updateOrgDto: UpdateOrganizationDto) {
    const org = await this.orgModel.findById(id);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    if (updateOrgDto.name) {
      const existing = await this.orgModel.findOne({
        name: updateOrgDto.name,
        _id: { $ne: id },
      });

      if (existing) {
        throw new BadRequestException({
          errors: {
            name: ['The Organization Name has already been taken.'],
          },
        });
      }
    }

    Object.assign(org, updateOrgDto);
    await org.save();

    return org;
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid Organization');
    }

    const org = await this.orgModel.findById(new Types.ObjectId(id));
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async list(page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;

    const matchStage: any = {};

    if (search) {
      const regex = new RegExp(search, 'i');

      matchStage.$or = [
        { name: regex },
        { detail: regex },
        { address: regex },
        { 'orgUser.first_name': regex },
        { 'orgUser.last_name': regex },
      ];
    }

    const pipeline = [
      {
        $lookup: {
          from: 'users',
          let: { orgId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$organization', '$$orgId'] },
                    { $eq: ['$user_type', UserType.ORGANIZATION] },
                  ],
                },
              },
            },
            {
              // Include user id also
              $project: {
                _id: 1,
                first_name: 1,
                last_name: 1,
                email: 1,
              },
            },
          ],
          as: 'orgUser',
        },
      },

      { $unwind: { path: '$orgUser', preserveNullAndEmptyArrays: true } },

      ...(search ? [{ $match: matchStage }] : []),

      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ];

    const countPipeline = [
      {
        $lookup: {
          from: 'users',
          let: { orgId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$organization', '$$orgId'] },
                    { $eq: ['$user_type', 'organization'] },
                  ],
                },
              },
            },
          ],
          as: 'orgUser',
        },
      },
      { $unwind: { path: '$orgUser', preserveNullAndEmptyArrays: true } },
      ...(search ? [{ $match: matchStage }] : []),
      { $count: 'total' },
    ];

    const items = await this.orgModel.aggregate(pipeline as any);
    const countResult = await this.orgModel.aggregate(countPipeline as any);
    const total = countResult[0]?.total || 0;

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
