import { UsersService } from '../../modules/users/users.service';
import { normalizeUsername } from '../../common/utils/normalize-username.util';

export async function seedInitialUser(
  usersService: UsersService,
): Promise<void> {
  const rawUsername = process.env.INITIAL_USER_USERNAME?.trim();
  const fullName = process.env.INITIAL_USER_FULL_NAME?.trim();
  const password = process.env.INITIAL_USER_PASSWORD;

  if (!rawUsername || !fullName || !password) {
    throw new Error('Initial user credentials are required');
  }

  const username = normalizeUsername(rawUsername);
  const existingUser = await usersService.findByUsername(username);

  if (existingUser) {
    console.log('Initial user already exists');
    return;
  }

  await usersService.create({
    username,
    fullName,
    password,
  });

  console.log('Initial user created successfully');
}
