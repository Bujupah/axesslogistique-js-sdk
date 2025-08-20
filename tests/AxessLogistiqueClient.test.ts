import axios, { AxiosInstance } from 'axios';
import {
  AxessLogistiqueClient,
  Environment,
  PickupRequest,
  PickupResponse,
  PickupStatus,
} from '../src/AxessLogistiqueClient';

// Mock axios
const mockAxios = axios as jest.Mocked<typeof axios>;
const mockAxiosInstance = {
  post: jest.fn(),
  get: jest.fn(),
} as unknown as jest.Mocked<AxiosInstance>;

jest.mock('axios', () => ({
  create: jest.fn(() => mockAxiosInstance),
}));

describe('AxessLogistiqueClient', () => {
  let client: AxessLogistiqueClient;
  const testApiKey = 'test-api-key-123';
  const testEnv: Environment = 'test';

  beforeEach(() => {
    jest.clearAllMocks();
    client = new AxessLogistiqueClient(testEnv, testApiKey);
  });

  describe('constructor', () => {
    it('should create axios instance with correct base URL for test environment', () => {
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: 'https://test.axesslogistique.com',
        headers: { 'Content-Type': 'application/json' },
      });
    });

    it('should create axios instance with correct base URL for prod environment', () => {
      const prodClient = new AxessLogistiqueClient('prod', testApiKey);
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: 'https://fast.axesslogistique.com',
        headers: { 'Content-Type': 'application/json' },
      });
    });

    it('should store the API key', () => {
      expect(client).toBeInstanceOf(AxessLogistiqueClient);
    });
  });

  describe('createPickup', () => {
    const mockPickupRequest: PickupRequest = {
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

    const mockPickupResponse: PickupResponse = {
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

    it('should create pickup successfully', async () => {
      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockPickupResponse,
      });

      const result = await client.createPickup(mockPickupRequest);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/api/pickups/new/v3/',
        {
          token: testApiKey,
          ...mockPickupRequest,
        }
      );
      expect(result).toEqual(mockPickupResponse);
    });

    it('should handle API errors', async () => {
      const errorMessage = 'API Error';
      mockAxiosInstance.post.mockRejectedValueOnce(new Error(errorMessage));

      await expect(client.createPickup(mockPickupRequest)).rejects.toThrow(
        errorMessage
      );
    });

    it('should include optional idEntrepot when provided', async () => {
      const requestWithEntrepot = { ...mockPickupRequest, idEntrepot: 5 };
      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockPickupResponse,
      });

      await client.createPickup(requestWithEntrepot);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/api/pickups/new/v3/',
        {
          token: testApiKey,
          ...requestWithEntrepot,
        }
      );
    });
  });

  describe('getPickupStatus', () => {
    const mockPickupStatus: PickupStatus = {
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

    it('should get pickup status successfully', async () => {
      const trackingNumber = 'TRK123456789';
      mockAxiosInstance.post.mockResolvedValueOnce({ data: mockPickupStatus });

      const result = await client.getPickupStatus(trackingNumber);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/api/v2/pickups/status/${trackingNumber}`,
        { token: testApiKey }
      );
      expect(result).toEqual(mockPickupStatus);
    });

    it('should handle API errors when getting status', async () => {
      const trackingNumber = 'INVALID_TRACKING';
      const errorMessage = 'Tracking number not found';
      mockAxiosInstance.post.mockRejectedValueOnce(new Error(errorMessage));

      await expect(client.getPickupStatus(trackingNumber)).rejects.toThrow(
        errorMessage
      );
    });
  });

  describe('getManyPickupStatuses', () => {
    const mockPickupStatuses: PickupStatus[] = [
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

    it('should get multiple pickup statuses successfully', async () => {
      const trackingNumbers = ['TRK123456789', 'TRK123456790'];
      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockPickupStatuses,
      });

      const result = await client.getManyPickupStatuses(trackingNumbers);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/api/v2/pickups/manystatuses/',
        { token: testApiKey, tracking_numbers: trackingNumbers }
      );
      expect(result).toEqual(mockPickupStatuses);
    });

    it('should handle mixed string and number tracking numbers', async () => {
      const trackingNumbers = ['TRK123456789', 123456790];
      mockAxiosInstance.post.mockResolvedValueOnce({
        data: mockPickupStatuses,
      });

      await client.getManyPickupStatuses(trackingNumbers);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/api/v2/pickups/manystatuses/',
        { token: testApiKey, tracking_numbers: trackingNumbers }
      );
    });

    it('should handle API errors when getting multiple statuses', async () => {
      const trackingNumbers = ['INVALID1', 'INVALID2'];
      const errorMessage = 'Invalid tracking numbers';
      mockAxiosInstance.post.mockRejectedValueOnce(new Error(errorMessage));

      await expect(
        client.getManyPickupStatuses(trackingNumbers)
      ).rejects.toThrow(errorMessage);
    });
  });

  describe('downloadBonDeCommande', () => {
    it('should download bon de commande successfully', async () => {
      const trackingNumber = 'TRK123456789';
      const mockPdfBuffer = Buffer.from('mock-pdf-content');
      mockAxiosInstance.post.mockResolvedValueOnce({ data: mockPdfBuffer });

      const result = await client.downloadBonDeCommande(trackingNumber);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/pickup/bondecommande/${trackingNumber}`,
        { token: testApiKey },
        { responseType: 'arraybuffer' }
      );
      expect(result).toBeInstanceOf(Buffer);
      expect(result).toEqual(mockPdfBuffer);
    });

    it('should handle API errors when downloading bon de commande', async () => {
      const trackingNumber = 'INVALID_TRACKING';
      const errorMessage = 'Document not found';
      mockAxiosInstance.post.mockRejectedValueOnce(new Error(errorMessage));

      await expect(
        client.downloadBonDeCommande(trackingNumber)
      ).rejects.toThrow(errorMessage);
    });
  });

  describe('getZones', () => {
    const mockZones = {
      Tunis: {
        Carthage: ['Carthage', 'Sidi Bou Said'],
        'La Marsa': ['La Marsa', 'Gammarth'],
      },
      Sfax: {
        'Sfax Ville': ['Sfax Centre', 'Sfax Nord'],
        'Sakiet Ezzit': ['Sakiet Ezzit'],
      },
    };

    it('should get zones successfully', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockZones });

      const result = await client.getZones();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/api/zones');
      expect(result).toEqual(mockZones);
    });

    it('should handle API errors when getting zones', async () => {
      const errorMessage = 'Zones not available';
      mockAxiosInstance.get.mockRejectedValueOnce(new Error(errorMessage));

      await expect(client.getZones()).rejects.toThrow(errorMessage);
    });
  });

  describe('error handling', () => {
    it('should handle network errors', async () => {
      const networkError = new Error('Network Error');
      mockAxiosInstance.post.mockRejectedValueOnce(networkError);

      await expect(client.createPickup({} as PickupRequest)).rejects.toThrow(
        'Network Error'
      );
    });

    it('should handle timeout errors', async () => {
      const timeoutError = new Error('Request timeout');
      mockAxiosInstance.post.mockRejectedValueOnce(timeoutError);

      await expect(client.createPickup({} as PickupRequest)).rejects.toThrow(
        'Request timeout'
      );
    });
  });
});
