export interface ApiResponse<T> {
  code: number;
  message: string;
  result: T;
}

// Interface de resposta paginada
export type PaginatedApiResponse<T> = ApiResponse<{
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}>;