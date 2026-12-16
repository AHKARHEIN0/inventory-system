import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

const API_URL = 'https://inventory-system-gg85.onrender.com/api/inventory';

type InventoryItem = {
  id: number;
  name: string;
  quantity: number;
  supplier?: string;
  category?: string;
  notes?: string;
};

type CategoryTotal = {
  count: number;
  units: number;
};

export default function SummaryTab() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError(null);

      fetch(API_URL)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`Could not load inventory (${res.status})`);
          }
          return res.json();
        })
        .then((data) => {
          if (!active) return;
          if (!Array.isArray(data)) {
            throw new Error('Unexpected response from the inventory API');
          }
          setItems(data);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (!active) return;
          console.error('API Error:', err);
          const message = err instanceof Error ? err.message : '';
          const status = message.match(/\((\d{3})\)$/);
          setError(
            status
              ? `Could not load inventory (${status[1]}).`
              : 'Could not load inventory.'
          );
          setItems([]);
          setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const totalUnits = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const categories = new Map<string, CategoryTotal>();
  const suppliers = new Set<string>();

  for (const item of items) {
    const category = item.category?.trim() || 'Uncategorized';
    const current = categories.get(category) ?? { count: 0, units: 0 };
    current.count += 1;
    current.units += Number(item.quantity) || 0;
    categories.set(category, current);

    const supplier = item.supplier?.trim();
    if (supplier) suppliers.add(supplier);
  }

  const categoryRows = [...categories.entries()].sort(
    (a, b) => b[1].units - a[1].units || a[0].localeCompare(b[0])
  );
  const outOfStock = items.filter((item) => (Number(item.quantity) || 0) <= 0);

  const stats = [
    { label: 'Items', value: items.length },
    { label: 'Units', value: totalUnits },
    { label: 'Categories', value: categories.size },
    { label: 'Suppliers', value: suppliers.size },
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        Inventory Summary
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : error ? (
        <Text style={{ fontSize: 16, color: '#ff3b30' }}>{error}</Text>
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
            {stats.map((stat) => (
              <View key={stat.label} style={{ width: '50%', padding: 6 }}>
                <View
                  style={{
                    backgroundColor: '#f2f2f2',
                    borderRadius: 10,
                    padding: 16,
                  }}
                >
                  <Text style={{ fontSize: 28, fontWeight: '700' }}>{stat.value}</Text>
                  <Text style={{ fontSize: 14, color: '#444' }}>{stat.label}</Text>
                </View>
              </View>
            ))}
          </View>

          {items.length === 0 ? (
            <Text style={{ marginTop: 20, fontSize: 16 }}>
              No items yet. Use the Add tab to create one.
            </Text>
          ) : (
            <>
              <Text style={{ fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 12 }}>
                By category
              </Text>
              {categoryRows.map(([category, total]) => (
                <View
                  key={category}
                  style={{
                    backgroundColor: '#f2f2f2',
                    borderRadius: 10,
                    padding: 16,
                    marginBottom: 12,
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600' }}>{category}</Text>
                  <Text>
                    {total.count} {total.count === 1 ? 'item' : 'items'} · {total.units}{' '}
                    {total.units === 1 ? 'unit' : 'units'}
                  </Text>
                </View>
              ))}

              <Text style={{ fontSize: 18, fontWeight: '600', marginTop: 12, marginBottom: 12 }}>
                Out of stock
              </Text>
              {outOfStock.length === 0 ? (
                <Text style={{ fontSize: 16 }}>Every item has a quantity above 0.</Text>
              ) : (
                outOfStock.map((item) => (
                  <View
                    key={item.id}
                    style={{
                      backgroundColor: '#f2f2f2',
                      borderRadius: 10,
                      padding: 16,
                      marginBottom: 12,
                    }}
                  >
                    <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
                    <Text>Quantity: 0</Text>
                  </View>
                ))
              )}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}
