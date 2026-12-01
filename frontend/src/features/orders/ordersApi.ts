import { apiClient } from '@/lib/apiClient';
import type {
  Address,
  Cancellation,
  DataEnvelope,
  Order,
  OrderQueryParams,
  Page,
} from '@/lib/types';

function cleanQuery(params: OrderQueryParams): Record<string, string> {
  const query: Record<string, string> = {};
  if (params.page !== undefined) query.page = String(params.page);
  if (params.pageSize !== undefined) query.pageSize = String(params.pageSize);
  if (params.status) query.status = params.status;
  return query;
}

export async function listOrders(params: OrderQueryParams = {}): Promise<Page<Order>> {
  const response = await apiClient.get<Page<Order>>('/orders', {
    params: cleanQuery(params),
  });
  return response.data;
}

export async function getOrder(orderId: string): Promise<Order> {
  const response = await apiClient.get<DataEnvelope<Order>>(`/orders/${encodeURIComponent(orderId)}`);
  return response.data.data;
}

export async function createOrder(
  payload: { cartVersion: number; shippingAddress: Address },
  idempotencyKey: string
): Promise<Order> {
  const response = await apiClient.post<DataEnvelope<Order>>('/orders', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response.data.data;
}

export async function cancelOrder(orderId: string): Promise<Cancellation> {
  const response = await apiClient.post<DataEnvelope<Cancellation>>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    {}
  );
  return response.data.data;
}

export async function deleteOrder(orderId: string): Promise<void> {
  await apiClient.delete(`/orders/${encodeURIComponent(orderId)}`);
}
