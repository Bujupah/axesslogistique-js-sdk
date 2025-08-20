import {
  AxessLogistiqueClient,
  PickupRequest,
  PickupStatus,
} from '../src/index';
import { writeFileSync } from 'fs';

class AxessLogistiqueManager {
  private client: AxessLogistiqueClient;

  constructor(environment: 'test' | 'prod', apiKey: string) {
    this.client = new AxessLogistiqueClient(environment, apiKey);
  }

  /**
   * Create multiple pickups in batch
   */
  async createBatchPickups(requests: PickupRequest[]): Promise<any> {
    console.log(`Creating ${requests.length} pickups...`);

    const results: any[] = [];
    const errors: any[] = [];

    for (let i = 0; i < requests.length; i++) {
      try {
        const result = await this.client.createPickup(requests[i]);
        results.push({
          index: i,
          success: true,
          trackingNumber: result.pickup.trackingNumber,
          pickupId: result.pickup.id,
        });
        console.log(
          `✓ Pickup ${i + 1} created: ${result.pickup.trackingNumber}`
        );
      } catch (error) {
        errors.push({
          index: i,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        console.error(
          `✗ Pickup ${i + 1} failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }

    console.log(`\nBatch creation completed:`);
    console.log(`- Success: ${results.length}`);
    console.log(`- Failed: ${errors.length}`);

    return { results, errors };
  }

  /**
   * Track multiple pickups and generate a report
   */
  async generateTrackingReport(trackingNumbers: string[]): Promise<void> {
    console.log(
      `\nGenerating tracking report for ${trackingNumbers.length} pickups...`
    );

    try {
      const statuses = await this.client.getManyPickupStatuses(trackingNumbers);

      const report = {
        generatedAt: new Date().toISOString(),
        totalPickups: trackingNumbers.length,
        statuses: statuses.map(status => ({
          trackingNumber: status.trackingNumber,
          status: status.status,
          subStatus: status.sub_status,
          driver: status.livreur,
          driverPhone: status.livreur_tel,
          lastUpdate: status.updated_at,
          clientName: status.client_name,
          clientPhone: status.client_phone,
        })),
        summary: {
          pending: statuses.filter(s => s.status.includes('En attente')).length,
          inTransit: statuses.filter(s => s.status.includes('En cours')).length,
          delivered: statuses.filter(s => s.status.includes('Livré')).length,
          failed: statuses.filter(s => s.status.includes('Échec')).length,
        },
      };

      // Save report to file
      const filename = `tracking-report-${Date.now()}.json`;
      writeFileSync(filename, JSON.stringify(report, null, 2));
      console.log(`✓ Tracking report saved to: ${filename}`);

      // Print summary
      console.log('\n📊 Tracking Summary:');
      console.log(`- Pending: ${report.summary.pending}`);
      console.log(`- In Transit: ${report.summary.inTransit}`);
      console.log(`- Delivered: ${report.summary.delivered}`);
      console.log(`- Failed: ${report.summary.failed}`);
    } catch (error) {
      console.error('Failed to generate tracking report:', error);
    }
  }

  /**
   * Download delivery documents for multiple pickups
   */
  async downloadBatchDocuments(
    trackingNumbers: string[],
    outputDir: string = './documents'
  ): Promise<void> {
    console.log(
      `\nDownloading documents for ${trackingNumbers.length} pickups...`
    );

    // Create output directory if it doesn't exist
    try {
      const fs = require('fs');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
    } catch (error) {
      console.error('Failed to create output directory:', error);
      return;
    }

    const results: any[] = [];

    for (const trackingNumber of trackingNumbers) {
      try {
        const pdfBuffer =
          await this.client.downloadBonDeCommande(trackingNumber);
        const filename = `${outputDir}/bon-commande-${trackingNumber}.pdf`;
        writeFileSync(filename, pdfBuffer);

        results.push({
          trackingNumber,
          success: true,
          filename,
          size: pdfBuffer.length,
        });

        console.log(`✓ Downloaded: ${filename} (${pdfBuffer.length} bytes)`);
      } catch (error) {
        results.push({
          trackingNumber,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        console.error(
          `✗ Failed to download document for ${trackingNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }

    const successCount = results.filter(r => r.success).length;
    console.log(
      `\nDocument download completed: ${successCount}/${trackingNumbers.length} successful`
    );
  }

  /**
   * Monitor pickup status with polling
   */
  async monitorPickup(
    trackingNumber: string,
    intervalMs: number = 30000,
    maxAttempts: number = 10
  ): Promise<void> {
    console.log(`\n🔍 Monitoring pickup: ${trackingNumber}`);
    console.log(
      `Polling every ${intervalMs / 1000} seconds, max ${maxAttempts} attempts`
    );

    let attempts = 0;
    let lastStatus = '';

    const poll = async (): Promise<void> => {
      try {
        const status = await this.client.getPickupStatus(trackingNumber);
        attempts++;

        if (status.status !== lastStatus) {
          console.log(`\n[${new Date().toLocaleTimeString()}] Status changed:`);
          console.log(`- Previous: ${lastStatus || 'N/A'}`);
          console.log(`- Current: ${status.status}`);
          console.log(`- Driver: ${status.livreur || 'Not assigned'}`);
          console.log(`- Last Update: ${status.updated_at}`);

          lastStatus = status.status;

          // Stop monitoring if delivered or failed
          if (
            status.status.includes('Livré') ||
            status.status.includes('Échec')
          ) {
            console.log(
              `\n✅ Monitoring completed - Final status: ${status.status}`
            );
            return;
          }
        } else {
          console.log(
            `[${new Date().toLocaleTimeString()}] No status change (${attempts}/${maxAttempts})`
          );
        }

        if (attempts >= maxAttempts) {
          console.log(`\n⏰ Monitoring timeout after ${maxAttempts} attempts`);
          return;
        }

        // Schedule next poll
        setTimeout(poll, intervalMs);
      } catch (error) {
        console.error(`Error polling status: ${error}`);
        attempts++;

        if (attempts < maxAttempts) {
          setTimeout(poll, intervalMs);
        }
      }
    };

    await poll();
  }
}

// Example usage
async function advancedUsage() {
  const manager = new AxessLogistiqueManager('test', 'your-api-key-here');

  try {
    // Example 1: Create multiple pickups
    const batchRequests: PickupRequest[] = [
      {
        adresseSource: '123 Street A, Tunis',
        gouvernoratSource: 'Tunis',
        delegationSource: 'Carthage',
        localiteSource: 'Carthage',
        nomContactSource: 'Client A',
        dateEnlevement: '2024-01-15',
        telContactSource: '+21612345678',
        adresseDestination: '456 Street B, Sfax',
        gouvernoratDestination: 'Sfax',
        delegationDestination: 'Sfax Ville',
        localiteDestination: 'Sfax',
        nomResponsableDestination: 'Recipient A',
        telContactDestination: '+21687654321',
        nomProduit: 'Product A',
        description: 'Description A',
        reference: 'REF-A-001',
        quantite: 1,
        fragile: false,
        prixTotal: 100.0,
        livraisonGratuite: false,
        produitEchange: false,
      },
      {
        adresseSource: '789 Street C, Tunis',
        gouvernoratSource: 'Tunis',
        delegationSource: 'La Marsa',
        localiteSource: 'La Marsa',
        nomContactSource: 'Client B',
        dateEnlevement: '2024-01-15',
        telContactSource: '+21612345679',
        adresseDestination: '012 Street D, Monastir',
        gouvernoratDestination: 'Monastir',
        delegationDestination: 'Monastir',
        localiteDestination: 'Monastir',
        nomResponsableDestination: 'Recipient B',
        telContactDestination: '+21687654322',
        nomProduit: 'Product B',
        description: 'Description B',
        reference: 'REF-B-001',
        quantite: 2,
        fragile: true,
        prixTotal: 200.0,
        livraisonGratuite: false,
        produitEchange: false,
      },
    ];

    const batchResult = await manager.createBatchPickups(batchRequests);
    const successfulTrackingNumbers = batchResult.results.map(
      r => r.trackingNumber
    );

    if (successfulTrackingNumbers.length > 0) {
      // Example 2: Generate tracking report
      await manager.generateTrackingReport(successfulTrackingNumbers);

      // Example 3: Download documents
      await manager.downloadBatchDocuments(successfulTrackingNumbers);

      // Example 4: Monitor a pickup (uncomment to use)
      // await manager.monitorPickup(successfulTrackingNumbers[0], 10000, 5);
    }
  } catch (error) {
    console.error('Advanced usage error:', error);
  }
}

// Run the example
if (require.main === module) {
  advancedUsage().catch(console.error);
}

export { AxessLogistiqueManager, advancedUsage };
