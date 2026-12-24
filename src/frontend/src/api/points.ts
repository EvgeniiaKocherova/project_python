import type { PointTransaction } from '../types/database';

const API_URL = 'http://127.0.0.1:8000';

export async function getPointsHistory(
  token: string
): Promise<PointTransaction[]> {
  const response = await fetch(`${API_URL}/points/history`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.detail ?? `Ошибка сервера: ${response.status}`;

    throw new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    );
  }

  return result as PointTransaction[];
}
