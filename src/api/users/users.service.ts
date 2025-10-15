import { Injectable, NotFoundException, BadRequestException, UnprocessableEntityException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import { User, UserDocument } from 'src/schema/user.schema';
import { UpdateProfileDto } from 'src/dto/update-profile.dto';
import { getAvatarUrl } from 'src/helpers';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  private readonly saltRounds: number;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private cfg: ConfigService,
    private jwt: JwtService,
  ) {
    this.saltRounds = Number(this.cfg.get('BCRYPT_SALT_ROUNDS') ?? 12);
  }

  async createUser(payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    contact_number?: string;
    is_active?: boolean;
  }): Promise<User> {
    const exists = await this.userModel.exists({ email: payload.email.toLowerCase() });
    if (exists) throw new BadRequestException('Email already in use');

    const hash = await bcrypt.hash(payload.password, this.saltRounds);
    const doc = new this.userModel({
      ...payload,
      email: payload.email.toLowerCase(),
      password: hash,
    });
    return doc.save();
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).select('+password');
  }

  async getById(id: string): Promise<User> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getByEmail(email: string): Promise<User | null> {
    return await this.userModel.findOne({ email: email.toLowerCase() });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (dto.email !== user.email) {
            const existingUser = await this.userModel.findOne({ 
                email: dto.email,
                _id: { $ne: userId },
            });

            if (existingUser) {
                throw new BadRequestException('Email already in use');
            }
        }

        if(dto.avatar === null) {
            delete dto.avatar;
        }

        Object.assign(user, dto);

        await user.save();

        await user.populate({
            path: "organizations",
            select: "name",
            model: "Organization",
        });

        const access_token = await this.jwt.signAsync({ 
          _id: String(user._id), 
          email: user.email, 
          user_type: user.user_type,
        });

        return { 
          user: {
            id: user._id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            contact_number: user.contact_number,
            avatar_url: getAvatarUrl(user),
            user_type: user.user_type,
            organizations: user.organizations,
            is_active: user.is_active,
          }, 
          access_token 
        };
    }

  async setResetToken(email: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.userModel.updateOne(
      { email: email.toLowerCase() },
      {
        $set: {
          reset_password_token: tokenHash,
          reset_password_expires: expiresAt,
        },
      },
    );
  }

  async consumeResetToken(token: string, newPassword: string): Promise<void> {
    // We store a hash, so we must find candidates and compare
    const candidates = await this.userModel
      .find({
        reset_password_expires: { $gt: new Date() },
      })
      .select('+reset_password_token +reset_password_expires');

    for (const u of candidates) {
      const ok = await bcrypt.compare(token, (u as any).reset_password_token ?? '');
      if (ok) {
        const hash = await bcrypt.hash(newPassword, this.saltRounds);
        await this.userModel.updateOne(
          { _id: u._id },
          {
            $set: { password: hash },
            $unset: { reset_password_token: '', reset_password_expires: '' },
          },
        );
        return;
      }
    }
    throw new UnprocessableEntityException('Invalid or expired reset token');
  }

  async updatePassword(userId: string, newHashedPassword: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $set: { password: newHashedPassword } },
    );
  }
}