
export interface PillCharacteristics {
  color: string;
  shape: string;
  size: string;
  imprint: string;
}

export interface ClinicalInfo {
  drugName: string;
  indications: string[];
  adultDosing: string;
  pediatricDosing: string;
  doseAdjustments: string;
  administration: string[];
  confidenceScore: number;
  imprintFound?: string;
  physicalMatch?: string;
}

export interface IdentificationResponse {
  candidates: ClinicalInfo[];
  summary: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
