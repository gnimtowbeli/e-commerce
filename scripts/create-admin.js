const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function createAdmin() {
  try {
    console.log('🔧 Création d\'un compte administrateur...\n');

    // Vérifier s'il existe déjà un admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (existingAdmin) {
      console.log('⚠️  Un administrateur existe déjà :');
      console.log(`   - Nom: ${existingAdmin.name}`);
      console.log(`   - Email: ${existingAdmin.email || 'N/A'}`);
      console.log(`   - Téléphone: ${existingAdmin.phone || 'N/A'}`);
      console.log(`   - Créé le: ${existingAdmin.createdAt}\n`);
      
      const answer = await askQuestion('Voulez-vous créer un autre administrateur ? (y/N): ');
      if (answer.toLowerCase() !== 'y' && answer.toLowerCase() !== 'yes') {
        console.log('❌ Création annulée.');
        process.exit(0);
      }
    }

    // Collecter les informations
    const name = await askQuestion('Nom complet de l\'administrateur: ');
    const email = await askQuestion('Email (optionnel, laissez vide si pas d\'email): ');
    const phone = await askQuestion('Téléphone (optionnel, laissez vide si pas de téléphone): ');
    
    // Validation : au moins email ou téléphone
    if (!email && !phone) {
      console.log('❌ Erreur: Vous devez fournir au moins un email ou un téléphone.');
      process.exit(1);
    }

    const password = await askQuestion('Mot de passe: ');
    if (password.length < 6) {
      console.log('❌ Erreur: Le mot de passe doit contenir au moins 6 caractères.');
      process.exit(1);
    }

    // Vérifier si l'email ou le téléphone existe déjà
    const whereClause = email ? { email } : { phone };
    const existingUser = await prisma.user.findFirst({
      where: whereClause
    });

    if (existingUser) {
      console.log('❌ Erreur: Un utilisateur avec cet email/téléphone existe déjà.');
      process.exit(1);
    }

    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Créer l'administrateur
    const admin = await prisma.user.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        passwordHash: hashedPassword,
        role: 'ADMIN',
        isApproved: true,
        isBlocked: false
      }
    });

    console.log('\n✅ Administrateur créé avec succès !');
    console.log(`   - ID: ${admin.id}`);
    console.log(`   - Nom: ${admin.name}`);
    console.log(`   - Email: ${admin.email || 'N/A'}`);
    console.log(`   - Téléphone: ${admin.phone || 'N/A'}`);
    console.log(`   - Rôle: ${admin.role}`);
    console.log(`   - Créé le: ${admin.createdAt}\n`);

    console.log('🚀 Vous pouvez maintenant vous connecter avec ces identifiants !');

  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    rl.close();
  }
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

// Lancer le script
createAdmin();
