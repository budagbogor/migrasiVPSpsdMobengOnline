
export interface VehicleData {
    make: string;
    model: string;
    variant: string;
    engineType: string;
    transmission: string;
    mileage: string;
    fuelType: string;
}

export interface ComplaintData {
    description: string;
    whenOccurs: string; // Timeframe (e.g., "Since 2 days ago")
    engineTemp: string; // Cold Start, Normal, Hot
    drivingCondition: string; // Idle, Acceleration, Cruising, Deceleration
    environmentLoad: string; // Rain, Incline, Heavy Load, Traffic Jam
    frequency: string; // Always, Intermittent, Rare
    isReproducible: boolean;
    hasCheckEngine: boolean;
    dtcCode: string;
    location: string;
    lastServiceItem?: string;
}

export interface DiagnosisResult {
    mainAnalysis: string;
    potentialCauses: Array<{
        cause: string;
        probability: number;
        description: string;
    }>;
    troubleshootingSteps: Array<{
        step: string;
        action: string;
    }>;
    requiredTools: string[];
    estimatedParts: Array<{
        name: string;
        partNumber: string;
        estimatedPrice?: string;
    }>;
    estimatedLaborTime: string;
    technicalLinks?: {
        serviceManual?: string;
        wiringDiagram?: string;
        partSellers?: string;
    };
}

export interface HistoryItem {
    id: string;
    timestamp: number;
    vehicle: VehicleData;
    complaint: ComplaintData;
    diagnosis: DiagnosisResult;
    confidence: number;
}
