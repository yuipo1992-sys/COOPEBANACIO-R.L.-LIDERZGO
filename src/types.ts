export interface SurveyResponse {
  id?: number;
  leader_name: string;
  department: string;
  transformational: number;
  transactional: number;
  servant: number;
  democratic: number;
  authoritarian: number;
  laissez_faire: number;
  comments: string;
  created_at?: string;
}

export interface SurveyStats {
  avg_transformational: number;
  avg_transactional: number;
  avg_servant: number;
  avg_democratic: number;
  avg_authoritarian: number;
  avg_laissez_faire: number;
  total_responses: number;
}
