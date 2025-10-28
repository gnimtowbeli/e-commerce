// Script simple pour tester la connexion PostgreSQL
const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  console.log('🔧 Test de connexion à PostgreSQL "assime"...');
  
  const prisma = new PrismaClient();
  
  try {
    await prisma.$connect();
    console.log('✅ Connexion à PostgreSQL réussie !');
    
    // Test d'une requête simple
    const userCount = await prisma.user.count();
    console.log(`📊 Nombre d'utilisateurs: ${userCount}`);
    
    console.log('\n🎉 Votre base de données PostgreSQL "assime" est prête !');
    
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.message);
    console.log('\n🔧 Vérifiez que:');
    console.log('1. PostgreSQL est démarré');
    console.log('2. La base de données "assime" existe');
    console.log('3. Les identifiants dans .env sont corrects');
    console.log('4. Le port 5432 est accessible');
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();


