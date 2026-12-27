import { PrismaClient } from '@prisma/client';
import {
  SEED_PRESETS,
  SEED_USERS,
  SEED_WEBHOOK_CONFIG,
} from '../src/config/seedData';

const prisma = new PrismaClient();

async function main() {
  for (const u of SEED_USERS) {
    await prisma.user.upsert({
      where: { email: u.email.toLowerCase() },
      update: {},
      create: {
        id: u.id,
        email: u.email.toLowerCase(),
        passwordHash: u.passwordHash,
        fullName: u.fullName,
        role: u.role,
        apiKey: u.apiKey,
      },
    });
  }

  for (const p of SEED_PRESETS) {
    await prisma.watermarkPreset.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        userId: p.userId ?? undefined,
        name: p.name,
        description: p.description,
        category: p.category,
        watermarkType: p.watermarkType,
        watermarkText: p.watermarkText,
        logoBase64: p.logoBase64 ?? undefined,
        position: p.position,
        opacity: p.opacity,
        fontSize: p.fontSize,
        rotation: p.rotation,
        color: p.color,
        targetWidth: p.targetWidth ?? undefined,
        targetHeight: p.targetHeight ?? undefined,
        fitMode: p.fitMode,
        outputFormat: p.outputFormat,
        quality: p.quality,
        namingPattern: p.namingPattern,
        isDefault: p.isDefault,
      },
    });
  }

  const existingCfg = await prisma.webhookConfig.findFirst();
  if (!existingCfg) {
    await prisma.webhookConfig.create({
      data: {
        id: SEED_WEBHOOK_CONFIG.id,
        name: SEED_WEBHOOK_CONFIG.name,
        targetUrl: SEED_WEBHOOK_CONFIG.targetUrl,
        secret: SEED_WEBHOOK_CONFIG.secret,
        enabled: SEED_WEBHOOK_CONFIG.enabled,
        events: SEED_WEBHOOK_CONFIG.events,
      },
    });
  }

  console.log('Seeded MarkFlow Studio PostgreSQL database successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
