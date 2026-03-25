import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createUserDto: CreateUserDto) {
    try {
      const user = await this.prisma.user.create({ data: createUserDto })
      if(user){
        const { password, ...rest } = user
        return rest
      } else{
        throw new ConflictException('User not created')
      }
    } catch (error) {
      throw new ConflictException(error.message)
    }
  }

  async findAll() {
    try {
      const users = await this.prisma.user.findMany()
      if(users){
        return users.map(user => {
          const { password, ...rest } = user
          return rest
        })
      } else {
        throw new ConflictException('No users found')
      }
    } catch (error) {
      throw new ConflictException(error.message)
    }
  }

  async findOne(id: number) {
    try {
      const user = await this.prisma.user.findUnique({ where: { id } })
      if(user){
        const { password, ...rest } = user
        return rest
      } else {
        throw new ConflictException('User not found')
      }
    } catch (error) {
      throw new ConflictException(error.message)
    }
  }
  async findOneByEmail(email: string) {
    try {
      const user = await this.prisma.user.findUnique({ where: { email } })
      if(user){
        return user
      } else {
        throw new ConflictException('User not found')
      }
    } catch (error) {
      throw new ConflictException(error.message)
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: updateUserDto
      })
      if(user){
        const { password, ...rest } = user
        return rest
      } else {
        throw new ConflictException('User not updated')
      }
    } catch (error) {
      throw new ConflictException(error.message)
    }
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
