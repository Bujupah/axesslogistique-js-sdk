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

Since this package is not published to npm, you can install it directly from GitHub:

```bash
npm install git+https://github.com/axesslogistique/axesslogistique-js-sdk.git
# or
yarn add git+https://github.com/axesslogistique/axesslogistique-js-sdk.git
# or
pnpm add git+https://github.com/axesslogistique/axesslogistique-js-sdk.git
```

You can also specify a specific branch, tag, or commit:

```bash
# Install from a specific branch
npm install git+https://github.com/axesslogistique/axesslogistique-js-sdk.git#main

# Install from a specific tag
npm install git+https://github.com/axesslogistique/axesslogistique-js-sdk.git#v1.0.0

# Install from a specific commit
npm install git+https://github.com/axesslogistique/axesslogistique-js-sdk.git#commit-hash
```

## ⚙️ Usage

After installing from GitHub, you can use the SDK as follows:

```ts
import { AxessLogistiqueClient } from 'axesslogistique-js-sdk';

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

## 🛠️ Development

### Prerequisites

- Node.js 16+
- pnpm (recommended) or npm

### Setup

```bash
# Clone the repository
git clone https://github.com/axesslogistique/axesslogistique-js-sdk.git
cd axesslogistique-js-sdk

# Install dependencies
pnpm install

# Build the project
pnpm build
```

### Testing

```bash
# Run unit tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run integration tests (requires API key)
AXESS_API_KEY=your-api-key pnpm test:integration
```

### Code Quality

```bash
# Lint code
pnpm lint

# Fix linting issues
pnpm lint:fix

# Format code
pnpm format

# Type checking
pnpm type-check
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Run the test suite (`pnpm test`)
6. Commit your changes (`git commit -m 'Add some amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue on GitHub
- Contact Axess Logistique support
- Check the [API documentation](https://www.axesslogistique.com/client/api)
