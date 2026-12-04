import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
  actionLabel?: string;
}

export const SectionHeader = React.memo(function SectionHeader({
  title,
  subtitle,
  onSeeAll,
  actionLabel = 'View All',
}: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} style={styles.pillBtn} activeOpacity={0.8}>
          <Text style={styles.seeAll}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: Spacing.sm,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    ...Typography.display,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.cream,
  },
  subtitle: {
    ...Typography.caption,
    fontSize: 12,
    marginTop: 2,
    color: Colors.creamDim,
  },
  pillBtn: {
    backgroundColor: Colors.darkPill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  seeAll: {
    ...Typography.bodySemibold,
    fontSize: 12,
    color: '#FFFFFF',
  },
});
