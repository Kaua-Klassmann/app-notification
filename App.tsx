import {
  Alert,
  Button,
  PermissionsAndroid,
  Platform,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import messaging from '@react-native-firebase/messaging';
import { useEffect, useState } from 'react';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 100,
  },
});

export default function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

async function getToken(): Promise<string | null> {
  if (Platform.OS === 'android') {
    const permission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );

    if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
      return null;
    }
  } else {
    const status = await messaging().requestPermission();

    if (
      status !== messaging.AuthorizationStatus.AUTHORIZED &&
      status !== messaging.AuthorizationStatus.PROVISIONAL
    ) {
      return null;
    }
  }

  return await messaging().getToken();
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    async function initToken() {
      setToken(await getToken());
    }

    initToken();

    messaging().onTokenRefresh(token => setToken(token));

    messaging().onMessage(async message => {
      // tudo necessário fica em message.notification
      Alert.alert(message.notification?.title ?? 'Sem titulo');
    });
  }, []);

  useEffect(() => {
    Alert.alert(token ?? 'nulo');
  }, [token]);

  async function sendNotification() {
    try {
      await fetch('http://192.168.0.105:3000', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
    } catch (err) {
      Alert.alert(String(err));
    }
  }

  return (
    <View style={styles.container}>
      <Button title="Enviar notificação" onPress={sendNotification} />
    </View>
  );
}
