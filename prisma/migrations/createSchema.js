const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'assime',
  password: 'postgres',
  port: 5432,
});

async function createSchema() {
  try {
    await client.connect();
    console.log('Connecté à PostgreSQL');

    const schemaName = 'socle';
    const query = `CREATE SCHEMA IF NOT EXISTS ${schemaName};`;

    await client.query(query);
    console.log(` Schéma "${schemaName}" créé avec succès !`);
  } catch (err) {
    console.error(' Erreur :', err);
  } finally {
    await client.end();
    console.log('Connexion fermée');
  }
}

createSchema();
