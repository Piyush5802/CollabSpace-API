import { IsString, IsEmail } from 'class-validator'
import { userRole } from '@prisma/client'

export class RegisterUserDto {
    @IsString()
    name: string

    @IsString()
    @IsEmail()
    email: string

    role: userRole

    @IsString()
    password: string
}

export class LoginUserDto {
    @IsString()
    @IsEmail()
    email: string

    @IsString()
    password: string
}

