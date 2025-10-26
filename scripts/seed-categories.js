// Script pour ajouter des catégories d'exemple
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedCategories() {
  console.log('🌱 Ajout des catégories d\'exemple...');
  
  try {
    // Catégories d'exemple
    const categories = [
      {
        code: 'ELEC',
        libelle: 'Électronique',
        statut: 'ACTIF'
      },
      {
        code: 'VET',
        libelle: 'Vêtements',
        statut: 'ACTIF'
      },
      {
        code: 'ALIM',
        libelle: 'Alimentation',
        statut: 'ACTIF'
      },
      {
        code: 'MAISON',
        libelle: 'Maison & Jardin',
        statut: 'ACTIF'
      },
      {
        code: 'SPORT',
        libelle: 'Sport & Loisirs',
        statut: 'ACTIF'
      },
      {
        code: 'BEAUTE',
        libelle: 'Beauté & Santé',
        statut: 'ACTIF'
      },
      {
        code: 'AUTO',
        libelle: 'Automobile',
        statut: 'ACTIF'
      },
      {
        code: 'LIVRE',
        libelle: 'Livres & Médias',
        statut: 'ACTIF'
      }
    ];

    for (const category of categories) {
      await prisma.categorie.upsert({
        where: { code: category.code },
        update: category,
        create: category
      });
      console.log(`✅ Catégorie "${category.libelle}" (${category.code}) ajoutée`);
    }

    console.log('\n🎉 Toutes les catégories ont été ajoutées avec succès !');
    
    // Afficher toutes les catégories
    const allCategories = await prisma.categorie.findMany({
      orderBy: { libelle: 'asc' }
    });
    
    console.log('\n📋 Liste des catégories :');
    allCategories.forEach(cat => {
      console.log(`  - ${cat.code}: ${cat.libelle} (${cat.statut})`);
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des catégories:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedCategories();

