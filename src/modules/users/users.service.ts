import { Injectable } from '@nestjs/common';
import { CryptoService } from '../../common/crypto/crypto.service';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { normalizeUsername } from '../../common/utils/normalize-username.util';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UserModel } from './models/user.model';
import { UsersRepository } from './repositories/users.repository';
import { UsernameAlreadyExistsError, UserNotFoundError } from './users.errors';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
  ) {}

  async findById(id: string): Promise<UserModel> {
    const user = await this.usersRepository.findById(id);

    if (!user) throw new UserNotFoundError();

    return user;
  }

  async findByUsername(username: string): Promise<UserModel | null> {
    return this.usersRepository.findByUsername(normalizeUsername(username));
  }

  async create(dto: CreateUserDto): Promise<UserModel> {
    const existingUser = await this.usersRepository.findByUsername(
      dto.username,
    );

    if (existingUser) throw new UsernameAlreadyExistsError();

    const passwordHash = await this.cryptoService.hashPassword(dto.password);

    return this.usersRepository.create({
      id: generateUuidV7(),
      username: dto.username,
      fullName: dto.fullName,
      passwordHash,
      isActive: true,
    });
  }
}
