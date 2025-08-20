import {
  Environment,
  PickupRequest,
  PickupResponse,
  PickupStatus,
  AxessLogistiqueClient,
} from '../src/index';

describe('TypeScript Types', () => {
  describe('Environment type', () => {
    it('should accept valid environment values', () => {
      const testEnv: Environment = 'test';
      const prodEnv: Environment = 'prod';

      expect(testEnv).toBe('test');
      expect(prodEnv).toBe('prod');
    });

    it('should not accept invalid environment values', () => {
      // This test ensures TypeScript compilation fails for invalid values
      // @ts-expect-error - Invalid environment value
      const invalidEnv: Environment = 'invalid';
    });
  });

  describe('PickupRequest interface', () => {
    it('should accept valid pickup request data', () => {
      const validRequest: PickupRequest = {
        adresseSource: '123 Test Street',
        gouvernoratSource: 'Tunis',
        delegationSource: 'Carthage',
        localiteSource: 'Carthage',
        nomContactSource: 'John Doe',
        dateEnlevement: '2024-01-15',
        telContactSource: '+21612345678',
        adresseDestination: '456 Delivery Street',
        gouvernoratDestination: 'Sfax',
        delegationDestination: 'Sfax Ville',
        localiteDestination: 'Sfax',
        nomResponsableDestination: 'Jane Smith',
        telContactDestination: '+21687654321',
        nomProduit: 'Test Product',
        description: 'Test product description',
        reference: 'REF123',
        quantite: 2,
        fragile: false,
        prixTotal: 150.5,
        livraisonGratuite: false,
        produitEchange: false,
      };

      expect(validRequest).toBeDefined();
      expect(validRequest.adresseSource).toBe('123 Test Street');
      expect(validRequest.quantite).toBe(2);
      expect(validRequest.fragile).toBe(false);
    });

    it('should accept optional idEntrepot field', () => {
      const requestWithEntrepot: PickupRequest = {
        adresseSource: '123 Test Street',
        gouvernoratSource: 'Tunis',
        delegationSource: 'Carthage',
        localiteSource: 'Carthage',
        nomContactSource: 'John Doe',
        dateEnlevement: '2024-01-15',
        telContactSource: '+21612345678',
        adresseDestination: '456 Delivery Street',
        gouvernoratDestination: 'Sfax',
        delegationDestination: 'Sfax Ville',
        localiteDestination: 'Sfax',
        nomResponsableDestination: 'Jane Smith',
        telContactDestination: '+21687654321',
        idEntrepot: 5,
        nomProduit: 'Test Product',
        description: 'Test product description',
        reference: 'REF123',
        quantite: 2,
        fragile: false,
        prixTotal: 150.5,
        livraisonGratuite: false,
        produitEchange: false,
      };

      expect(requestWithEntrepot.idEntrepot).toBe(5);
    });

    it('should accept null idEntrepot field', () => {
      const requestWithNullEntrepot: PickupRequest = {
        adresseSource: '123 Test Street',
        gouvernoratSource: 'Tunis',
        delegationSource: 'Carthage',
        localiteSource: 'Carthage',
        nomContactSource: 'John Doe',
        dateEnlevement: '2024-01-15',
        telContactSource: '+21612345678',
        adresseDestination: '456 Delivery Street',
        gouvernoratDestination: 'Sfax',
        delegationDestination: 'Sfax Ville',
        localiteDestination: 'Sfax',
        nomResponsableDestination: 'Jane Smith',
        telContactDestination: '+21687654321',
        idEntrepot: null,
        nomProduit: 'Test Product',
        description: 'Test product description',
        reference: 'REF123',
        quantite: 2,
        fragile: false,
        prixTotal: 150.5,
        livraisonGratuite: false,
        produitEchange: false,
      };

      expect(requestWithNullEntrepot.idEntrepot).toBeNull();
    });
  });

  describe('PickupResponse interface', () => {
    it('should accept valid pickup response data', () => {
      const validResponse: PickupResponse = {
        pickup: {
          id: 12345,
          trackingNumber: 'TRK123456789',
          status: 'pending',
          reference: 'REF123',
          'prix sous-total': 140.0,
          'frais total': 10.5,
          'prix total': 150.5,
          destination: 'Sfax',
          externalCode: null,
        },
        expediteur: 'John Doe',
      };

      expect(validResponse).toBeDefined();
      expect(validResponse.pickup.id).toBe(12345);
      expect(validResponse.pickup.trackingNumber).toBe('TRK123456789');
      expect(validResponse.pickup['prix total']).toBe(150.5);
      expect(validResponse.expediteur).toBe('John Doe');
    });

    it('should accept externalCode as string', () => {
      const responseWithExternalCode: PickupResponse = {
        pickup: {
          id: 12345,
          trackingNumber: 'TRK123456789',
          status: 'pending',
          reference: 'REF123',
          'prix sous-total': 140.0,
          'frais total': 10.5,
          'prix total': 150.5,
          destination: 'Sfax',
          externalCode: 'EXT123',
        },
        expediteur: 'John Doe',
      };

      expect(responseWithExternalCode.pickup.externalCode).toBe('EXT123');
    });
  });

  describe('PickupStatus interface', () => {
    it('should accept valid pickup status data', () => {
      const validStatus: PickupStatus = {
        pickupId: '12345',
        trackingNumber: 'TRK123456789',
        statusv1: 'en_cours',
        status: 'En cours de livraison',
        sub_status: 'En route',
        livreur: 'Ahmed Ben Ali',
        livreur_tel: '+21612345678',
        reason: null,
        reference: 'REF123',
        client_name: 'John Doe',
        client_phone: '+21687654321',
        updated_at: '2024-01-15T10:30:00Z',
      };

      expect(validStatus).toBeDefined();
      expect(validStatus.pickupId).toBe('12345');
      expect(validStatus.status).toBe('En cours de livraison');
      expect(validStatus.livreur).toBe('Ahmed Ben Ali');
    });

    it('should accept null values for optional fields', () => {
      const statusWithNulls: PickupStatus = {
        pickupId: '12345',
        trackingNumber: 'TRK123456789',
        statusv1: 'livre',
        status: 'Livré',
        sub_status: null,
        livreur: null,
        livreur_tel: null,
        reason: null,
        reference: null,
        client_name: 'John Doe',
        client_phone: '+21687654321',
        updated_at: '2024-01-15T11:00:00Z',
      };

      expect(statusWithNulls.sub_status).toBeNull();
      expect(statusWithNulls.livreur).toBeNull();
      expect(statusWithNulls.reason).toBeNull();
    });
  });

  describe('AxessLogistiqueClient class', () => {
    it('should be instantiable with valid parameters', () => {
      const client = new AxessLogistiqueClient('test', 'test-api-key');
      expect(client).toBeInstanceOf(AxessLogistiqueClient);
    });

    it('should have all required methods', () => {
      const client = new AxessLogistiqueClient('test', 'test-api-key');

      expect(typeof client.createPickup).toBe('function');
      expect(typeof client.getPickupStatus).toBe('function');
      expect(typeof client.getManyPickupStatuses).toBe('function');
      expect(typeof client.downloadBonDeCommande).toBe('function');
      expect(typeof client.getZones).toBe('function');
    });
  });

  describe('Type compatibility', () => {
    it('should allow arrays of PickupStatus', () => {
      const statuses: PickupStatus[] = [
        {
          pickupId: '12345',
          trackingNumber: 'TRK123456789',
          statusv1: 'en_cours',
          status: 'En cours de livraison',
          sub_status: 'En route',
          livreur: 'Ahmed Ben Ali',
          livreur_tel: '+21612345678',
          reason: null,
          reference: 'REF123',
          client_name: 'John Doe',
          client_phone: '+21687654321',
          updated_at: '2024-01-15T10:30:00Z',
        },
        {
          pickupId: '12346',
          trackingNumber: 'TRK123456790',
          statusv1: 'livre',
          status: 'Livré',
          sub_status: null,
          livreur: 'Mohamed Ben Salah',
          livreur_tel: '+21687654321',
          reason: null,
          reference: 'REF124',
          client_name: 'Jane Smith',
          client_phone: '+21612345678',
          updated_at: '2024-01-15T11:00:00Z',
        },
      ];

      expect(statuses).toHaveLength(2);
      expect(statuses[0]?.trackingNumber).toBe('TRK123456789');
      expect(statuses[1]?.trackingNumber).toBe('TRK123456790');
    });

    it('should allow mixed tracking numbers array', () => {
      const trackingNumbers: (string | number)[] = ['TRK123456789', 123456790];
      expect(trackingNumbers).toHaveLength(2);
      expect(typeof trackingNumbers[0]).toBe('string');
      expect(typeof trackingNumbers[1]).toBe('number');
    });
  });
});
