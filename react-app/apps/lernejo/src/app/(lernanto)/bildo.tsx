// Image d'une section ou d'une question en plein écran, à agrandir avec deux doigts (BildoZomo).
import { View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import BildoZomo from '@/komponantoj/BildoZomo'

export default function Bildo() {
  const { url, alt } = useLocalSearchParams<{ url: string; alt?: string }>()
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <BildoZomo src={url} alt={alt} dom={{ style: { flex: 1 }, containerStyle: { flex: 1 }, scrollEnabled: false }} />
    </View>
  )
}
