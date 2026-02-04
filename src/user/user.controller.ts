import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user.service';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) { }

  @MessagePattern('get_users')
  async getUsers() {
    return this.userService.findAll();
  }

  @MessagePattern('get_user')
  async getUser(@Payload() data: { id: string }) {
    return this.userService.findOne(data.id);
  }
  //for search users
  @MessagePattern('search_users')
  async searchUsers(@Payload() data: { query: string }) {
    console.log(`[UserController] searchUsers - Searching users with query: ${data.query}`);
    return this.userService.search(data.query);
  }


  @MessagePattern('get_user_by_email')
  async getUserByEmail(@Payload() data: { email: string }) {
    const user = await this.userService.findByEmail(data.email);
    if (!user) {
      return { error: 'User not found' };
    }
    const userObject = user.toObject();
    const { password, ...userWithoutPassword } = userObject;
    return { user: userWithoutPassword, service: 'user-service' };
  }

  @MessagePattern('create_user')
  async createUser(@Payload() data: any) {
    return this.userService.create(data);
  }

  @MessagePattern('update_user')
  async updateUser(@Payload() data: { id: string;[key: string]: any }) {
    const { id, ...updateData } = data;
    return this.userService.update(id, updateData);
  }

  @MessagePattern('delete_user')
  async deleteUser(@Payload() data: { id: string }) {
    return this.userService.remove(data.id);
  }

  @MessagePattern('login')
  async login(@Payload() data: any) {
    return this.userService.validateUser(data);
  }
}

