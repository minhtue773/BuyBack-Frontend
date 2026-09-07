export interface Order {
  id: string;
  imei: string;
  service_name: string;
  price: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  result_json: string;
  result_html: string;
  created_at: string;
}
