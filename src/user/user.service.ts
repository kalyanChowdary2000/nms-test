import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,

  ) { }

  async findAll() {
    console.log('[UserService] findAll - Fetching all users');
    const users = await this.userModel.find().select('-password').exec();
    console.log(`[UserService] findAll - Found ${users.length} users`);
    return { users, service: 'user-service' };
  }

  async findOne(id: string) {
    console.log(`[UserService] findOne - Fetching user with id: ${id}`);
    const user = await this.userModel.findById(id).select('-password').exec();
    if (!user) {
      console.log(`[UserService] findOne - User not found: ${id}`);
      return { error: 'User not found' };
    }
    console.log(`[UserService] findOne - User found: ${user.email}`);
    return { user, service: 'user-service' };
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email }).exec();
  }

  async create(createUserDto: CreateUserDto) {
    console.log(`[UserService] create - Creating user with email: ${createUserDto.email}`);
    try {
      const existingUser = await this.findByEmail(createUserDto.email);
      if (existingUser) {
        console.log(`[UserService] create - User already exists: ${createUserDto.email}`);
        throw new ConflictException('User with this email already exists');
      }

      console.log(`[UserService] create - Saving password (plaintext for development)`);
      // Skip bcrypt hashing for development to avoid native binding issues
      // TODO: Enable bcrypt in production
      const newUser = new this.userModel({
        ...createUserDto,
        password: createUserDto.password, // Save plaintext for now
      });
      console.log(`[UserService] create - Saving user to database`);
      const savedUser = await newUser.save();
      console.log(`[UserService] create - User created successfully: ${savedUser._id}`);
      const userObject = savedUser.toObject();
      const { password, ...userWithoutPassword } = userObject;
      return { user: userWithoutPassword, service: 'user-service' };
    } catch (error) {
      console.error(`[UserService] create - Error creating user:`, error);
      throw error;
    }
  }

  async update(id: string, updateUserDto: any) {
    console.log(`[UserService] update - Updating user with id: ${id}`);
    if (updateUserDto.password) {
      console.log(`[UserService] update - Saving password (plaintext for development)`);
      // Skip bcrypt hashing for development
      // updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password')
      .exec();
    if (!updatedUser) {
      console.log(`[UserService] update - User not found: ${id}`);
      return { error: 'User not found' };
    }
    console.log(`[UserService] update - User updated successfully: ${updatedUser.email}`);
    return { user: updatedUser, service: 'user-service' };
  }


  // for search users
  async search(query: string) {
    console.log(`[UserService] search - Searching users with query: ${query}`);

    const users = await this.userModel
      .find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
        ],
      })
      .select('-password')
      .exec();

    console.log(`[UserService] search - Found ${users.length} users`);
    return { users, service: 'user-service' };
  }


  async remove(id: string) {
    console.log(`[UserService] remove - Deleting user with id: ${id}`);
    const deletedUser = await this.userModel.findByIdAndDelete(id).select('-password').exec();
    if (!deletedUser) {
      console.log(`[UserService] remove - User not found: ${id}`);
      return { error: 'User not found' };
    }
    console.log(`[UserService] remove - User deleted successfully: ${deletedUser.email}`);
    return { user: deletedUser, service: 'user-service' };
  }

  async validateUser(loginDto: LoginDto) {
    console.log(`[UserService] validateUser - Validating login for: ${loginDto.email}`);
    const user = await this.findByEmail(loginDto.email);
    if (!user) {
      console.log(`[UserService] validateUser - User not found: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Plaintext comparison for development (skip bcrypt)
    // TODO: Enable bcrypt.compare in production
    const isPasswordValid = loginDto.password === user.password;
    if (!isPasswordValid) {
      console.log(`[UserService] validateUser - Invalid password for: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    console.log(`[UserService] validateUser - Login successful for: ${loginDto.email}`);
    // const userObject = user.toObject();
    // const { password, ...userWithoutPassword } = userObject;
    // return { user: userWithoutPassword, service: 'user-service' };

    const userObject = user.toObject();
    const { password, ...userWithoutPassword } = userObject;

    /* 🔐 JWT PAYLOAD */
    const payload = {
      sub: user._id,
      email: user.email,
    };

    /* 🔑 SIGN TOKEN */
    const access_token = this.jwtService.sign(payload);

    return {
      user: userWithoutPassword,
      access_token,
      service: 'user-service',
    };

  }
}
