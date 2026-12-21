import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 10;
// Pre-computed dummy hash so missing-user login checks spend comparable time to real checks.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('__cloudwise_timing_guard__', BCRYPT_ROUNDS);

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const hashFromEnv = (plain, prehashed) => {
  const trimmedHash = prehashed?.trim();
  if (trimmedHash) return trimmedHash;
  if (typeof plain === 'string' && plain.length > 0) {
    return bcrypt.hashSync(plain, BCRYPT_ROUNDS);
  }
  return null;
};

const buildUserStore = () => {
  const users = new Map();

  // Demo evaluator account (configured via environment variables)
  const evaluatorEmail = normalizeEmail(process.env.EVALUATOR_EMAIL || 'evaluator@cloudwise.demo');
  const evaluatorHash = hashFromEnv(
    process.env.EVALUATOR_PASSWORD,
    process.env.EVALUATOR_PASSWORD_HASH
  );
  if (evaluatorEmail && evaluatorHash) {
    users.set(evaluatorEmail, {
      id: 'evaluator-demo-001',
      name: process.env.EVALUATOR_NAME?.trim() || 'Test Evaluator',
      email: evaluatorEmail,
      role: 'evaluator',
      passwordHash: evaluatorHash,
      isDemo: true
    });
  }

  // Optional admin account (configured via environment variables)
  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const adminHash = hashFromEnv(process.env.ADMIN_PASSWORD, process.env.ADMIN_PASSWORD_HASH);
  if (adminEmail && adminHash) {
    users.set(adminEmail, {
      id: 'admin-001',
      name: process.env.ADMIN_NAME?.trim() || 'CloudWise Admin',
      email: adminEmail,
      role: 'admin',
      passwordHash: adminHash,
      isDemo: false
    });
  }

  // Optional standard user account (configured via environment variables)
  const userEmail = normalizeEmail(process.env.USER_EMAIL);
  const userHash = hashFromEnv(process.env.USER_PASSWORD, process.env.USER_PASSWORD_HASH);
  if (userEmail && userHash) {
    users.set(userEmail, {
      id: 'user-001',
      name: process.env.USER_NAME?.trim() || 'CloudWise User',
      email: userEmail,
      role: 'user',
      passwordHash: userHash,
      isDemo: false
    });
  }

  return users;
};

// Re-evaluated if env vars change (useful in tests and serverless cold starts).
let cachedKey = '';
let cachedStore = new Map();

const getEnvSnapshot = () =>
  JSON.stringify([
    process.env.EVALUATOR_EMAIL,
    process.env.EVALUATOR_NAME,
    process.env.EVALUATOR_PASSWORD,
    process.env.EVALUATOR_PASSWORD_HASH,
    process.env.ADMIN_EMAIL,
    process.env.ADMIN_NAME,
    process.env.ADMIN_PASSWORD,
    process.env.ADMIN_PASSWORD_HASH,
    process.env.USER_EMAIL,
    process.env.USER_NAME,
    process.env.USER_PASSWORD,
    process.env.USER_PASSWORD_HASH
  ]);

const getStore = () => {
  const key = getEnvSnapshot();
  if (key !== cachedKey) {
    cachedStore = buildUserStore();
    cachedKey = key;
  }
  return cachedStore;
};

export const findUserByEmail = (email) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  return getStore().get(normalized) || null;
};

export const findEvaluatorUser = () => {
  const evaluatorEmail = normalizeEmail(process.env.EVALUATOR_EMAIL || 'evaluator@cloudwise.demo');
  return getStore().get(evaluatorEmail) || null;
};

export const verifyPassword = async (plainPassword, user) => {
  const candidate = typeof plainPassword === 'string' ? plainPassword : '';
  const hash = user?.passwordHash || DUMMY_PASSWORD_HASH;
  const matches = await bcrypt.compare(candidate, hash);
  return Boolean(user && matches);
};

export const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isDemo: Boolean(user.isDemo)
});

export const getUserCountByRole = () => {
  const counts = {};
  for (const user of getStore().values()) {
    counts[user.role] = (counts[user.role] || 0) + 1;
  }
  return counts;
};
