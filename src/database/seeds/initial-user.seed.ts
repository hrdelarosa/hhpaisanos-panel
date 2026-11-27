import { UsersService } from '../../modules/users/users.service';
import { normalizeUsername } from '../../common/utils/normalize-username.util';

export async function seedInitialUser(
  usersService: UsersService,
): Promise<void> {
  const username = process.env.INITIAL_USER_USERNAME?.trim();
  const fullName = process.env.INITIAL_USER_FULL_NAME?.trim();
  const password = process.env.INITIAL_USER_PASSWORD;

  if (!username || !fullName || !password) {
    throw new Error('Initial user credentials are required');
  }

  const existingUser = await usersService.findByUsername(
    normalizeUsername(username),
  );

  if (existingUser) {
    console.log('Initial user already exists');
    return;
  }

  await usersService.provision({
    username,
    fullName,
    password,
  });

  console.log('Initial user created successfully');
}
