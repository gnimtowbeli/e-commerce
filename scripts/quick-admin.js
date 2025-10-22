const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createQuickAdmin() {
  try {
    console.log('🔧 Création rapide d\'un administrateur...\n');

    // Vérifier s'il existe déjà un admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (existingAdmin) {
      console.log('⚠️  Un administrateur existe déjà :');
      console.log(`   - Nom: ${existingAdmin.name}`);
      console.log(`   - Email: ${existingAdmin.email || 'N/A'}`);
      console.log(`   - Téléphone: ${existingAdmin.phone || 'N/A'}\n`);
      return;
    }

    // Créer un admin par défaut
    const adminData = {
      name: 'Administrateur',
      email: 'admin@assime.com',
      passwordHash: await bcrypt.hash('admin123', 12),
      role: 'ADMIN',
      isApproved: true,
      isBlocked: false
    };

    const admin = await prisma.user.create({
      data: adminData
    });

    console.log('✅ Administrateur créé avec succès !');
    console.log(`   - Nom: ${admin.name}`);
    console.log(`   - Email: ${admin.email}`);
    console.log(`   - Mot de passe: admin123`);
    console.log(`   - Rôle: ${admin.role}\n`);

    console.log('🚀 Vous pouvez maintenant vous connecter avec :');
    console.log('   Email: admin@assime.com');
    console.log('   Mot de passe: admin123');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createQuickAdmin();
