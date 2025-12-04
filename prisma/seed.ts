import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test Google user
  const googleUser = await prisma.user.upsert({
    where: {
      socialProvider_socialId: {
        socialProvider: 'GOOGLE',
        socialId: 'google-test-user-id-123',
      },
    },
    update: {},
    create: {
      email: 'testuser@gmail.com',
      socialProvider: 'GOOGLE',
      socialId: 'google-test-user-id-123',
      firstName: 'Google',
      lastName: 'User',
      profilePicture: 'https://lh3.googleusercontent.com/a/default-user',
      role: 'USER',
      isActive: true,
    },
  });

  console.log('✅ Google test user created:', googleUser.email);

  // Create test Apple user
  const appleUser = await prisma.user.upsert({
    where: {
      socialProvider_socialId: {
        socialProvider: 'APPLE',
        socialId: 'apple-test-user-id-456',
      },
    },
    update: {},
    create: {
      email: null, // Apple user with hidden email
      socialProvider: 'APPLE',
      socialId: 'apple-test-user-id-456',
      firstName: 'Apple',
      lastName: 'User',
      role: 'USER',
      isActive: true,
    },
  });

  console.log('✅ Apple test user created (hidden email)', appleUser.email);

  // Create admin user via Google
  const admin = await prisma.user.upsert({
    where: {
      socialProvider_socialId: {
        socialProvider: 'GOOGLE',
        socialId: 'google-admin-id-789',
      },
    },
    update: {},
    create: {
      email: 'admin@example.com',
      socialProvider: 'GOOGLE',
      socialId: 'google-admin-id-789',
      firstName: 'Admin',
      lastName: 'User',
      profilePicture: 'https://lh3.googleusercontent.com/a/admin-user',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Admin user created:', admin.email);

  console.log('🎉 Seeding completed!');
  console.log('');
  console.log('ℹ️  Note: These are test users for development.');
  console.log('ℹ️  In production, users will be created via Google/Apple Sign-In.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
