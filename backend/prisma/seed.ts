import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Hutech@2026', 8);

  const lead = await prisma.user.upsert({
    where: { email: 'dat.lm@hutech.edu.vn' },
    update: {},
    create: {
      email: 'dat.lm@hutech.edu.vn',
      passwordHash,
      fullName: 'Lê Minh Đạt (Nhóm trưởng - Nhóm 7)',
      role: 'ADMIN',
      apiKey: process.env.DEFAULT_API_KEY || 'mf_live_hutech_nhom7_2026',
    },
  });

  await prisma.watermarkPreset.upsert({
    where: { id: 'pre_hutech_fb' },
    update: {},
    create: {
      id: 'pre_hutech_fb',
      userId: lead.id,
      name: 'HUTECH Facebook Post (1200×630)',
      description: 'Chuẩn hóa ảnh truyền thông Facebook kèm dấu bản quyền góc phải dưới.',
      category: 'SOCIAL',
      watermarkType: 'TEXT',
      watermarkText: '© HUTECH IT • Nhóm 7',
      position: 'bottom-right',
      opacity: 0.65,
      fontSize: 30,
      rotation: 0,
      color: '#FFFFFF',
      targetWidth: 1200,
      targetHeight: 630,
      fitMode: 'cover',
      outputFormat: 'webp',
      quality: 84,
      namingPattern: '{prefix}_FB_{index}_{date}',
      isDefault: true,
    },
  });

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
