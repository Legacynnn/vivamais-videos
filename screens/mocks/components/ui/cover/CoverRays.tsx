import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { BRAND, withOpacity } from '~/theme/colors';

import { fixture } from '@screens/fixture';

export function CoverRays(_props: { offset?: unknown }) {
  if (fixture().role !== 'doctor') return null;
  return (
    <View pointerEvents="none" style={styles.layer}>
      <LinearGradient
        colors={[withOpacity(BRAND.violet[600], 0.95), withOpacity(BRAND.violet[700], 0.7), withOpacity(BRAND.violet[800], 0)]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', zIndex: 0, top: 0, left: 0, right: 0, height: 520, overflow: 'hidden' },
});
