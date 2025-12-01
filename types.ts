export enum BuildingType {
  SCHOOL = 'Школа',
  RESIDENTIAL = 'Жилой дом',
  HOSPITAL = 'Больница',
  FACTORY = 'Завод',
  WAREHOUSE = 'Склад',
  MALL = 'Торговый центр',
  SPORTS_COMPLEX = 'Спорткомплекс',
  OFFICE = 'Бизнес центр'
}

export interface AnalysisResult {
  score: number;
  summary: string;
  explanation: string[];
  recommendations: string[];
  clarifications: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Coordinates {
  lat: number;
  lng: number;
}
