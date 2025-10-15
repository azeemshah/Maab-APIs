import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import { Label } from 'src/decorators/label.decorator';

export class UpdateProfileDto {
    @Label('First Name')
    @IsString()
    first_name: string;

    @Label('Last Name')
    @IsString()
    last_name: string;

    @Label('Email')
    @IsEmail()
    email: string;

    @Label('Contact Number')
    @IsOptional()
    @IsString()
    contact_number?: string;

    @Label('Avatar')
    @IsOptional()
    avatar?: string | null;
}