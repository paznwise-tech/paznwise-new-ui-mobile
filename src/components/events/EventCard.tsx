import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Colors, Typography, Radius, Spacing } from '@/constants/theme';
import { Event } from '@/types';

const { width } = Dimensions.get('window');

interface EventCardProps {
  item: Event;
  onPress: () => void;
  horizontal?: boolean;
}

export const EventCard = React.memo(function EventCard({ item, onPress, horizontal }: EventCardProps) {
  const cardWidth = horizontal ? width * 0.72 : width - Spacing.md * 2;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { width: cardWidth }]}
      activeOpacity={0.85}
    >
      <View style={styles.imageWrap}>
        <RemoteImage uri={item.img} kind="event" seed={item.id || item.title} style={styles.image} contentFit="cover" transition={300} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText} numberOfLines={1}>{item.date} · {item.city}</Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.pricePill}>
            <Text style={styles.price}>{item.price === 0 ? 'Free' : `₹${item.price.toLocaleString('en-IN')}`}</Text>
          </View>
          <Text style={styles.going}>{item.going} going</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  imageWrap: { width: '100%', height: 156, position: 'relative', backgroundColor: Colors.bgElevated },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute', top: Spacing.sm, left: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full,
  },
  badgeText: { ...Typography.bodySemibold, fontSize: 10, color: Colors.cream },
  info: { padding: 12 },
  title: { ...Typography.bodyBold, fontSize: 15, lineHeight: 20, color: Colors.cream, marginBottom: 4 },
  meta: { flexDirection: 'row', marginBottom: 8 },
  metaText: { ...Typography.caption, fontSize: 12, color: Colors.creamDim },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pricePill: {
    backgroundColor: Colors.goldDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  price: { ...Typography.bodyBold, color: Colors.primary, fontSize: 12 },
  going: { ...Typography.caption, fontSize: 11, color: Colors.creamDim },
});
