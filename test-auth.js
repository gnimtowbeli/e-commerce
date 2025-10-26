// Script de test pour vérifier l'authentification
const axios = require('axios');

async function testAuth() {
  try {
    console.log('🔧 Test de l\'authentification...');
    
    // Test 1: Route publique
    console.log('\n1. Test route publique /api/health');
    const healthResponse = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Route publique fonctionne:', healthResponse.data);
    
    // Test 2: Route protégée sans token
    console.log('\n2. Test route protégée sans token');
    try {
      await axios.get('http://localhost:5000/api/boutiques/vendor/test-id');
    } catch (error) {
      console.log('❌ Erreur attendue (pas de token):', error.response?.status, error.response?.data);
    }
    
    // Test 3: Route protégée avec token invalide
    console.log('\n3. Test route protégée avec token invalide');
    try {
      await axios.get('http://localhost:5000/api/boutiques/vendor/test-id', {
        headers: { Authorization: 'Bearer invalid-token' }
      });
    } catch (error) {
      console.log('❌ Erreur attendue (token invalide):', error.response?.status, error.response?.data);
    }
    
    // Test 4: Route des boutiques publiques
    console.log('\n4. Test route boutiques publiques');
    const boutiquesResponse = await axios.get('http://localhost:5000/api/boutiques');
    console.log('✅ Route boutiques publiques fonctionne:', boutiquesResponse.data);
    
    console.log('\n🎯 Conclusion: Le serveur fonctionne, mais l\'authentification est requise pour /vendor/:id');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

testAuth();

