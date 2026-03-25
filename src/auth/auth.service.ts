import { Injectable } from '@nestjs/common';
import { LoginUserDto, RegisterUserDto } from './dto/create-auth.dto';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService, private readonly jwtService: JwtService) {}
  async create(createAuthDto: RegisterUserDto) {
    try {
      const password = createAuthDto.password;
      const saltOrRounds = 10;
      const hash = await bcrypt.hash(password, saltOrRounds);
      createAuthDto.password = hash;
      const user = await this.userService.create(createAuthDto);
      if(user){
        const access_token = this.jwtService.sign({
          userId: user.id,
          role: user.role,
        });
        return { status: true, data: {user, access_token}};
      } else{
        return { status: false, message: 'User not created' };
      }
    } catch (error) {
      return { status: false, message: error.message };
    }
  }

  async login(loginUserDto: LoginUserDto) {
    try {
      const user = await this.userService.findOneByEmail(loginUserDto.email);
      if(!user){
        return { status: false, message: 'Invalid credentials1' };
      }
      console.log(user)
      // const password = loginUserDto.password;
      // const saltOrRounds = 10;
      // const hash = await bcrypt.hash(password, saltOrRounds);
      if (user) {
        const isMatch = await bcrypt.compare(loginUserDto.password, user.password);
        if (!isMatch) {
          return { status: false, message: 'Invalid credentials2' };
        }
        const { password, ...rest } = user
        const access_token = this.jwtService.sign({
          userId: user.id,
          role: user.role,
        });
        return { status: true, data: {rest, access_token}};
      } else{
        return { status: false, message: 'Invalid credentials' };
      }
    } catch (error) {
      return { status: false, message: error.message };
    }
  }

  async findOne(id: number) {
    try {
      const user = await this.userService.findOne(id);
      if(user){
        return { status: true, data: user };
      } else{
        return { status: false, message: 'Invalid Authentication Found' };
      }
    } catch (error) {
      return { status: false, message: error.message };
    }
  }
}
