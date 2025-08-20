// src/AxessLogistiqueClient.ts
import axios, { AxiosInstance } from "axios";

export type Environment = "test" | "prod";

const BASE_URLS: Record<Environment, string> = {
	test: "https://test.axesslogistique.com",
	prod: "https://fast.axesslogistique.com",
};

// ------------------- Types -------------------

export interface PickupRequest {
	adresseSource: string;
	gouvernoratSource: string;
	delegationSource: string;
	localiteSource: string;
	nomContactSource: string;
	dateEnlevement: string; // YYYY-MM-DD
	telContactSource: string;
	adresseDestination: string;
	gouvernoratDestination: string;
	delegationDestination: string;
	localiteDestination: string;
	nomResponsableDestination: string;
	telContactDestination: string;
	idEntrepot?: number | null;
	nomProduit: string;
	description: string;
	reference: string;
	quantite: number;
	fragile: boolean;
	prixTotal: number;
	livraisonGratuite: boolean;
	produitEchange: boolean;
}

export interface PickupResponse {
	pickup: {
		id: number;
		trackingNumber: string;
		status: string;
		reference: string;
		["prix sous-total"]: number;
		["frais total"]: number;
		["prix total"]: number;
		destination: string;
		externalCode: string | null;
	};
	expediteur: string;
}

export interface PickupStatus {
	pickupId: string;
	trackingNumber: string;
	statusv1: string;
	status: string;
	sub_status: string | null;
	livreur: string | null;
	livreur_tel: string | null;
	reason: string | null;
	reference: string | null;
	client_name: string;
	client_phone: string;
	updated_at: string;
}

// ------------------- Client -------------------

export class AxessLogistiqueClient {
	private api: AxiosInstance;
	private token: string;

	constructor(env: Environment, apiKey: string) {
		this.token = apiKey;
		this.api = axios.create({
			baseURL: BASE_URLS[env],
			headers: { "Content-Type": "application/json" },
		});
	}

	/** Ajouter un Pickup */
	async createPickup(data: PickupRequest): Promise<PickupResponse> {
		const res = await this.api.post<PickupResponse>("/api/pickups/new/v3/", {
			token: this.token,
			...data,
		});
		return res.data;
	}

	/** Récupérer le status d'un pickup */
	async getPickupStatus(trackingNumber: string): Promise<PickupStatus> {
		const res = await this.api.post<PickupStatus>(
			`/api/v2/pickups/status/${trackingNumber}`,
			{ token: this.token }
		);
		return res.data;
	}

	/** Récupérer les statuts en masse */
	async getManyPickupStatuses(
		trackingNumbers: (string | number)[]
	): Promise<PickupStatus[]> {
		const res = await this.api.post<PickupStatus[]>(
			"/api/v2/pickups/manystatuses/",
			{ token: this.token, tracking_numbers: trackingNumbers }
		);
		return res.data;
	}

	/** Télécharger le bon de livraison (PDF buffer) */
	async downloadBonDeCommande(trackingNumber: string): Promise<Buffer> {
		const res = await this.api.post<ArrayBuffer>(
			`/pickup/bondecommande/${trackingNumber}`,
			{ token: this.token },
			{ responseType: "arraybuffer" }
		);
		return Buffer.from(res.data);
	}

	/** Obtenir les zones disponibles */
	async getZones(): Promise<Record<string, any>> {
		const res = await this.api.get<Record<string, any>>("/api/zones");
		return res.data;
	}
}
