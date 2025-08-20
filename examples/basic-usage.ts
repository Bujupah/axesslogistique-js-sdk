import { AxessLogistiqueClient, PickupRequest } from '../src/index';

async function basicUsage() {
  // Initialize the client
  const client = new AxessLogistiqueClient('test', 'your-api-key-here');

  try {
    // 1. Get available zones
    console.log('Fetching available zones...');
    const zones = await client.getZones();
    console.log('Available governorates:', Object.keys(zones));

    // 2. Create a pickup
    console.log('\nCreating a pickup...');
    const pickupRequest: PickupRequest = {
      adresseSource: '123 Test Street, Carthage',
      gouvernoratSource: 'Tunis',
      delegationSource: 'Carthage',
      localiteSource: 'Carthage',
      nomContactSource: 'John Doe',
      dateEnlevement: '2024-01-15',
      telContactSource: '+21612345678',
      adresseDestination: '456 Delivery Street, Sfax',
      gouvernoratDestination: 'Sfax',
      delegationDestination: 'Sfax Ville',
      localiteDestination: 'Sfax',
      nomResponsableDestination: 'Jane Smith',
      telContactDestination: '+21687654321',
      nomProduit: 'Test Product',
      description: 'Sample product for testing',
      reference: `REF-${Date.now()}`,
      quantite: 1,
      fragile: false,
      prixTotal: 100.0,
      livraisonGratuite: false,
      produitEchange: false,
    };

    const pickup = await client.createPickup(pickupRequest);
    console.log('Pickup created successfully!');
    console.log('Tracking number:', pickup.pickup.trackingNumber);
    console.log('Pickup ID:', pickup.pickup.id);
    console.log('Total price:', pickup.pickup['prix total']);

    // 3. Track the pickup
    console.log('\nTracking pickup status...');
    const status = await client.getPickupStatus(pickup.pickup.trackingNumber);
    console.log('Current status:', status.status);
    console.log('Driver:', status.livreur || 'Not assigned yet');

    // 4. Download delivery document
    console.log('\nDownloading delivery document...');
    const pdfBuffer = await client.downloadBonDeCommande(
      pickup.pickup.trackingNumber
    );
    console.log('PDF downloaded, size:', pdfBuffer.length, 'bytes');

    // 5. Track multiple pickups (example with existing tracking numbers)
    console.log('\nTracking multiple pickups...');
    const trackingNumbers = [pickup.pickup.trackingNumber];
    const statuses = await client.getManyPickupStatuses(trackingNumbers);
    console.log('Multiple statuses retrieved:', statuses.length);
  } catch (error) {
    console.error('Error occurred:', error);
  }
}

// Run the example
if (require.main === module) {
  basicUsage().catch(console.error);
}

export { basicUsage };
