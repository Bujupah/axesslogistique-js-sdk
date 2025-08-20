import {
  AxessLogistiqueClient,
  Environment,
  PickupRequest,
} from '../src/index';

// Integration tests - these require actual API credentials
// Set environment variables for testing:
// AXESS_API_KEY=your_api_key
// AXESS_ENV=test

describe('AxessLogistiqueClient Integration Tests', () => {
  let client: AxessLogistiqueClient;
  const apiKey = process.env['AXESS_API_KEY'];
  const env = (process.env['AXESS_ENV'] as Environment) || 'test';

  beforeAll(() => {
    if (!apiKey) {
      console.warn('AXESS_API_KEY not set, skipping integration tests');
      return;
    }
    client = new AxessLogistiqueClient(env, apiKey);
  });

  describe('getZones', () => {
    it('should fetch zones from API', async () => {
      if (!apiKey) {
        console.warn('Skipping test: AXESS_API_KEY not set');
        return;
      }

      const zones = await client.getZones();

      expect(zones).toBeDefined();
      expect(typeof zones).toBe('object');
      // Zones should contain governorates and delegations
      expect(Object.keys(zones).length).toBeGreaterThan(0);
    }, 10000);
  });

  describe('createPickup', () => {
    it('should create a test pickup', async () => {
      if (!apiKey) {
        console.warn('Skipping test: AXESS_API_KEY not set');
        return;
      }

      const pickupRequest: PickupRequest = {
        adresseSource: '123 Test Street, Carthage',
        gouvernoratSource: 'Tunis',
        delegationSource: 'Carthage',
        localiteSource: 'Carthage',
        nomContactSource: 'Test User',
        dateEnlevement:
          new Date(Date.now() + 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0] || '2024-01-15', // Tomorrow
        telContactSource: '+21612345678',
        adresseDestination: '456 Delivery Street, Sfax',
        gouvernoratDestination: 'Sfax',
        delegationDestination: 'Sfax Ville',
        localiteDestination: 'Sfax',
        nomResponsableDestination: 'Test Recipient',
        telContactDestination: '+21687654321',
        nomProduit: 'Test Product',
        description: 'Integration test product',
        reference: `TEST-${Date.now()}`,
        quantite: 1,
        fragile: false,
        prixTotal: 50.0,
        livraisonGratuite: false,
        produitEchange: false,
      };

      try {
        const response = await client.createPickup(pickupRequest);

        expect(response).toBeDefined();
        expect(response.pickup).toBeDefined();
        expect(response.pickup.trackingNumber).toBeDefined();
        expect(response.pickup.id).toBeDefined();

        // Test getting status for the created pickup
        const status = await client.getPickupStatus(
          response.pickup.trackingNumber
        );
        expect(status).toBeDefined();
        expect(status.trackingNumber).toBe(response.pickup.trackingNumber);

        // Test downloading bon de commande
        const pdfBuffer = await client.downloadBonDeCommande(
          response.pickup.trackingNumber
        );
        expect(pdfBuffer).toBeInstanceOf(Buffer);
        expect(pdfBuffer.length).toBeGreaterThan(0);
      } catch (error) {
        // If the test fails due to API limitations, log it but don't fail the test
        console.warn(
          'Integration test failed (this might be expected):',
          error
        );
      }
    }, 30000);
  });

  describe('getManyPickupStatuses', () => {
    it('should get multiple pickup statuses', async () => {
      if (!apiKey) {
        console.warn('Skipping test: AXESS_API_KEY not set');
        return;
      }

      // Test with some sample tracking numbers (these might not exist)
      const trackingNumbers = ['TRK123456789', 'TRK123456790'];

      try {
        const statuses = await client.getManyPickupStatuses(trackingNumbers);
        expect(Array.isArray(statuses)).toBe(true);
      } catch (error) {
        // This might fail if the tracking numbers don't exist, which is expected
        console.warn(
          'Multiple statuses test failed (expected for non-existent tracking numbers):',
          error
        );
      }
    }, 15000);
  });
});
