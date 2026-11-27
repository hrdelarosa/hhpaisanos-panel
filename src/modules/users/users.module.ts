import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { CryptoModule } from '../../common/crypto/crypto.module';
import { UsersRepository } from './repositories/users.repository';
import { DrizzleUsersRepository } from './repositories/drizzle-users.repository';

@Module({
  imports: [CryptoModule],
  providers: [
    UsersService,
    {
      provide: UsersRepository,
      useClass: DrizzleUsersRepository,
    },
  ],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
