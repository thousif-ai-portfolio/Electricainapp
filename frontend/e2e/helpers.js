// Shared helpers for the E2E suites.

/** Unique-enough values so every test run registers fresh users. */
export function uniqueUser(prefix = 'e2e') {
  const stamp = Date.now() + '' + Math.floor(Math.random() * 1000);
  return {
    name: `${prefix} user ${stamp.slice(-5)}`,
    email: `${prefix}${stamp}@test.com`,
    phone: stamp.slice(-10),
    password: 'password123',
  };
}

/** Register a new account through the UI and end up logged in. */
export async function register(page, user, role = 'CUSTOMER') {
  await page.goto('/register');
  await page.getByLabel('Full name').fill(user.name);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Phone').fill(user.phone);
  await page.getByLabel('Password').fill(user.password);
  await page.getByLabel('I am a…').selectOption(role);
  await page.getByRole('button', { name: 'Register' }).click();
  // Navbar shows the user's name (linking to /profile) once logged in.
  await page.getByRole('link', { name: user.name }).waitFor();
}

/** Log in through the UI. */
export async function login(page, email, password) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
}
