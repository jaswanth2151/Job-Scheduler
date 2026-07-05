import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository';
import { BadRequestError, UnauthorizedError } from '../utils/errors';

export class AuthService {
  private userRepository = new UserRepository();

  async register(data: any) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new BadRequestError('Email already in use');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.userRepository.create({
      email: data.email,
      passwordHash,
      name: data.name,
      role: 'ADMIN', 
    });

    return this.generateAuthResponse(user);
  }

  async login(data: any) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid credentials');
    }

    return this.generateAuthResponse(user);
  }

  async getMe(id: string) {
    return this.userRepository.findById(id);
  }

  private generateAuthResponse(user: any) {
    const token = jwt.sign(
      { id: user.id, role: user.role, organizationId: user.organizationId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    return {
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token,
    };
  }
}
