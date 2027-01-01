import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { healthCheck } from '../src/lib/api';

export default function HomeScreen() {
  const [status, setStatus] = useState<string>('checking…');

  const check = useCallback(async () => {
    try {
      const res = await healthCheck();
      setStatus(res.status);
    } catch {
      setStatus('api unreachable — start the api-server template');
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MyApp Mobile</Text>
      <Text>API status: {status}</Text>
      <Text style={styles.hint}>Set EXPO_PUBLIC_API_URL to your api-server URL.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 22, fontWeight: '600' },
  hint: { color: '#666', textAlign: 'center' },
});
