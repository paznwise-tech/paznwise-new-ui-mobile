import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Radius, Spacing } from '@/constants/theme';
import { StarRow } from '@/components/ui/StarRow';
import { Performer } from '@/types';

interface PerformerCardProps {
  item: Performer;
  onPress: () => void;
}

export const PerformerCard = React.memo(function PerformerCard({ item, onPress }: PerformerCardProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.85}>
      <View style={styles.imageWrap}>
        <RemoteImage uri={item.img} kind="performer" seed={item.type || item.id || item.name} style={styles.image} contentFit="cover" transition={300} />
        <LinearGradient colors={['transparent', 'rgba(17,24,39,0.55)']} style={styles.gradient} />
        <View style={styles.typeTag}>
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <StarRow rating={item.rating} count={item.reviews} />
        <Text style={styles.price}>{item.price}</Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 164,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  imageWrap: { width: '100%', height: 150, position: 'relative', backgroundColor: Colors.bgElevated },
  image: { width: '100%', height: '100%' },
  gradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%' },
  typeTag: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: Radius.full,
  },
  typeText: { ...Typography.bodySemibold, fontSize: 10, color: Colors.cream },
  info: { padding: 12 },
  name: { ...Typography.bodySemibold, fontSize: 13, color: Colors.cream, marginBottom: 3 },
  price: { ...Typography.bodyBold, fontSize: 13, color: Colors.primary, marginTop: 4 },
});
