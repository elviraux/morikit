import React, { useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { getBagItemCount } from '@/services/storage';

const COLORS = {
  coral: '#E57373',
  white: '#FFFFFF',
};

interface AnimatedBagIconProps {
  color: string;
  size: number;
  focused: boolean;
}

export default function AnimatedBagIcon({
  color,
  size,
}: AnimatedBagIconProps) {
  const [bagCount, setBagCount] = useState(0);
  const [prevCount, setPrevCount] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  const animateBadge = useCallback(() => {
    // Scale and bounce animation for badge
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: -4,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [scaleAnim, bounceAnim]);

  const loadBagCount = useCallback(async () => {
    const count = await getBagItemCount();
    if (count !== prevCount && count > prevCount) {
      animateBadge();
    }
    setPrevCount(bagCount);
    setBagCount(count);
  }, [bagCount, prevCount, animateBadge]);

  useFocusEffect(
    useCallback(() => {
      loadBagCount();
      const interval = setInterval(loadBagCount, 1000);
      return () => clearInterval(interval);
    }, [loadBagCount])
  );

  return (
    <View style={styles.container}>
      <Ionicons name="bag-outline" size={size} color={color} />
      {bagCount > 0 && (
        <Animated.View
          style={[
            styles.badge,
            {
              transform: [{ scale: scaleAnim }, { translateY: bounceAnim }],
            },
          ]}
        >
          <Text style={styles.badgeText}>{bagCount > 99 ? '99+' : bagCount}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: COLORS.coral,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
});
