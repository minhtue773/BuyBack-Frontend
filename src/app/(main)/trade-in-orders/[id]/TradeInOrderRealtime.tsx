'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type TradeInOrderRealtimeProps = { orderId: number };

export function TradeInOrderRealtime({ orderId }: TradeInOrderRealtimeProps) {
  const router = useRouter();

  useEffect(() => {
    let isDisposed = false;
    let echo: import('laravel-echo').default<'reverb'> | undefined;

    async function subscribe() {
      const [{ default: Echo }, { default: Pusher }] = await Promise.all([
        import('laravel-echo'),
        import('pusher-js'),
      ]);
      if (isDisposed) return;

      const host = process.env.NEXT_PUBLIC_REVERB_HOST || window.location.hostname;
      const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT || 8080);
      const scheme = process.env.NEXT_PUBLIC_REVERB_SCHEME || 'http';
      const key = process.env.NEXT_PUBLIC_REVERB_APP_KEY || '';
      const connection = new Echo({
        broadcaster: 'reverb',
        key,
        Pusher,
        wsHost: host,
        wsPort: port,
        wssPort: port,
        forceTLS: scheme === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/api/broadcasting/auth',
      });
      echo = connection;

      connection.private(`trade-in-orders.${orderId}`)
        .listen('.trade-in-order.changed', () => router.refresh());
    }

    void subscribe();

    return () => {
      isDisposed = true;
      echo?.leave(`trade-in-orders.${orderId}`);
      echo?.disconnect();
    };
  }, [orderId, router]);

  return null;
}
