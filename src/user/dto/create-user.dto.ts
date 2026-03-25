import { IsString, IsEmail, IsPhoneNumber } from "class-validator";
import { userRole } from "@prisma/client";

export class CreateUserDto {
    @IsString()
    name: string

    @IsString()
    @IsEmail()
    email: string

    @IsString()
    password: string
    
    role: userRole
}
