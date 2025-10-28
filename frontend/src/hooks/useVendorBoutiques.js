import { useState, useEffect, useCallback } from 'react';
import boutiqueService from '../services/boutiqueService';

/**
 * Hook personnalisé pour gérer les boutiques d'un vendeur
 * @param {string} vendorId - ID du vendeur
 * @param {boolean} autoLoad - Charger automatiquement les données au montage
 */
export const useVendorBoutiques = (vendorId, autoLoad = true) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [count, setCount] = useState(0);
  const [boutiques, setBoutiques] = useState([]);
  const [stats, setStats] = useState(null);

  // Fonction pour récupérer le nombre de boutiques
  const fetchCount = useCallback(async () => {
    if (!vendorId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await boutiqueService.countBoutiqueByVendorId(vendorId);
      setCount(data.boutiqueCount);
      return data.boutiqueCount;
    } catch (err) {
      setError('Erreur lors de la récupération du nombre de boutiques');
      console.error('fetchCount error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  // Fonction pour récupérer toutes les boutiques
  const fetchBoutiques = useCallback(async () => {
    if (!vendorId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await boutiqueService.getBoutiquesByVendorId(vendorId);
      setBoutiques(data.boutiques);
      return data.boutiques;
    } catch (err) {
      setError('Erreur lors de la récupération des boutiques');
      console.error('fetchBoutiques error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  // Fonction pour récupérer les statistiques complètes
  const fetchStats = useCallback(async () => {
    if (!vendorId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await boutiqueService.getVendorStats(vendorId);
      setStats(data);
      setCount(data.count);
      setBoutiques(data.boutiques);
      return data;
    } catch (err) {
      setError('Erreur lors de la récupération des statistiques');
      console.error('fetchStats error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  // Fonction pour récupérer les limites d'abonnement
  const fetchLimits = useCallback(async () => {
    try {
      setError(null);
      const data = await boutiqueService.getSubscriptionLimits();
      return data;
    } catch (err) {
      setError('Erreur lors de la récupération des limites');
      console.error('fetchLimits error:', err);
      throw err;
    }
  }, []);

  // Fonction pour rafraîchir toutes les données
  const refresh = useCallback(async () => {
    return await fetchStats();
  }, [fetchStats]);

  // Chargement automatique au montage
  useEffect(() => {
    if (vendorId && autoLoad) {
      fetchStats();
    }
  }, [vendorId, autoLoad, fetchStats]);

  return {
    // État
    loading,
    error,
    count,
    boutiques,
    stats,
    
    // Actions
    fetchCount,
    fetchBoutiques,
    fetchStats,
    fetchLimits,
    refresh,
    
    // Utilitaires
    hasBoutiques: boutiques.length > 0,
    canCreateMore: true, // À implémenter selon les limites d'abonnement
  };
};

export default useVendorBoutiques;

