# AxessLogistique TypeScript SDK

A simple TypeScript SDK client for integrating with the **AxessLogistique** delivery system.  
This wrapper provides typed methods for creating pickups, retrieving statuses, downloading delivery notes, and listing available zones.

---

## ✨ Features

- Create new pickups
- Get the status of a pickup
- Get statuses of multiple pickups at once
- Download delivery note (PDF)
- Fetch available zones
- Supports both **Test** and **Production** environments

---

## 📦 Installation

```bash
npm install axesslogistique-sdk
# or
yarn add axesslogistique-sdk
```

## ⚙️ Usage

```ts
import { AxessLogistiqueClient } from 'axesslogistique-sdk';

async function run() {
  // Initialize client (use "prod" for production)
  const client = new AxessLogistiqueClient('test', 'YOUR_API_KEY');

  // 1. Create a pickup
  const pickup = await client.createPickup({
    adresseSource: 'Adresse',
    gouvernoratSource: 'Ariana',
    delegationSource: 'Sidi Thabet',
    localiteSource: 'Cite Dridi',
    nomContactSource: 'Nom contact',
    dateEnlevement: '2025-04-04',
    telContactSource: '45124512',
    adresseDestination: 'Adresse',
    gouvernoratDestination: 'Ariana',
    delegationDestination: 'Sidi Thabet',
    localiteDestination: 'Cite Dridi',
    nomResponsableDestination: 'Nom contact',
    telContactDestination: '45124512',
    idEntrepot: null,
    nomProduit: 'Produit',
    description: 'Description du colis',
    reference: '#21124',
    quantite: 4,
    fragile: true,
    prixTotal: 79,
    livraisonGratuite: false,
    produitEchange: false,
  });

  console.log('Pickup created:', pickup);

  // 2. Get pickup status
  const status = await client.getPickupStatus('TNtrans-0001111');
  console.log('Pickup status:', status);

  // 3. Get multiple statuses
  const statuses = await client.getManyPickupStatuses([
    'TNtrans-0001111',
    'TNtrans-0002222',
  ]);
  console.log('Many statuses:', statuses);

  // 4. Download delivery note (PDF buffer)
  const pdfBuffer = await client.downloadBonDeCommande('TNtrans-0001111');
  require('fs').writeFileSync('bon_de_commande.pdf', pdfBuffer);

  // 5. Get zones
  const zones = await client.getZones();
  console.log('Zones:', zones);
}

run().catch(console.error);
```

## 🌍 Environments

Test → https://test.axesslogistique.com/
Production → https://fast.axesslogistique.com/

Select environment when initializing the client:

```ts
const client = new AxessLogistiqueClient('test', 'API_KEY'); // test
const client = new AxessLogistiqueClient('prod', 'API_KEY'); // production
```
