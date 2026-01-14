import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onPress: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <ImageBackground
        source={{
          uri:
            course.imageUrl ||
            'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=60',
        }}
        style={styles.image}
        imageStyle={styles.imageInner}
      >
        <LinearGradient
          colors={['rgba(4,7,20,0.1)', 'rgba(4,7,20,0.9)']}
          style={styles.imageOverlay}
        >
          <View style={styles.tagRow}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{course.isPublished ? 'Live cohort' : 'Draft mode'}</Text>
            </View>
            <View style={[styles.tag, styles.secondaryTag]}>
              <Text style={styles.tagText}>{course.subject || 'Multi-track'}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle} numberOfLines={2}>
            {course.title}
          </Text>
        </LinearGradient>
      </ImageBackground>

      <View style={styles.content}>
        <Text style={styles.description} numberOfLines={2}>
          {course.description}
        </Text>
        <View style={styles.footer}>
          <View>
            <Text style={styles.metaLabel}>Sessions</Text>
            <Text style={styles.metaValue}>{course.isPublished ? 'Weekly live labs' : 'In review'}</Text>
          </View>
          <View style={styles.pricePill}>
            <Text style={styles.price}>₹{course.price}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 190,
  },
  imageInner: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  imageOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.white + '22',
    marginRight: 8,
  },
  secondaryTag: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: 12,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 28,
  },
  content: {
    padding: 20,
  },
  description: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 18,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '600',
  },
  pricePill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
