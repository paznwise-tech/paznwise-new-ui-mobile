import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Colors, Typography, Radius, Spacing } from '@/constants/theme';
import { Artwork } from '@/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.md * 2 - Spacing.sm) / 2;

interface ArtCardProps {
  item: Artwork;
  onPress: () => void;
  fullWidth?: boolean;
}

export const ArtCard = React.memo(function ArtCard({ item, onPress, fullWidth }: ArtCardProps) {
  const cardWidth = fullWidth ? width - Spacing.md * 2 : CARD_WIDTH;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { width: cardWidth }]}
      activeOpacity={0.85}
    >
      <View style={styles.imageContainer}>
        <RemoteImage
          uri={item.img}
          kind="artwork"
          seed={item.id || item.title}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        {item.tag && (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{item.tag}</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
        <Text style={styles.price}>₹{item.price.toLocaleString('en-IN')}</Text>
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
    marginBottom: Spacing.sm,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
    backgroundColor: Colors.bgElevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tag: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  tagText: {
    ...Typography.bodySemibold,
    color: Colors.cream,
    fontSize: 10,
  },
  info: {
    padding: 12,
  },
  title: {
    ...Typography.bodySemibold,
    fontSize: 14,
    color: Colors.cream,
    marginBottom: 2,
  },
  artist: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.creamDim,
    marginBottom: 6,
  },
  price: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.cream,
  },
});
