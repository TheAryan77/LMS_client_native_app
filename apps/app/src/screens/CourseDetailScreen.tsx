import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { courseAPI, enrollmentAPI } from '../services/api';
import { Course } from '../types';
import { useAuthStore } from '../store/authStore';

export const CourseDetailScreen = ({ route, navigation }: any) => {
  const { courseId } = route.params;
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    fetchCourseDetail();
  }, [courseId]);

  const fetchCourseDetail = async () => {
    try {
      const response = await courseAPI.getById(courseId);
      setCourse(response.data);
    } catch (error) {
      console.error('Failed to fetch course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollmentAPI.enroll(courseId);
      setEnrolled(true);
      alert('Successfully enrolled!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Course not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroWrapper}>
          <ImageBackground
            source={{
              uri:
                course.imageUrl ||
                'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=60',
            }}
            style={styles.image}
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.2)', 'rgba(4,7,20,0.95)']}
              style={styles.imageOverlay}
            >
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={20} color={colors.white} />
              </TouchableOpacity>
              <View style={styles.heroMetaRow}>
                <View style={styles.heroBadge}>
                  <Ionicons name="albums" size={14} color={colors.white} />
                  <Text style={styles.heroBadgeText}>{course.subject || 'Multi-Discipline'}</Text>
                </View>
                {course.isPublished && (
                  <View style={[styles.heroBadge, styles.heroBadgeSuccess]}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.white} />
                    <Text style={styles.heroBadgeText}>Published</Text>
                  </View>
                )}
              </View>
              <Text style={styles.heroTitle}>{course.title}</Text>
              <Text style={styles.heroSubtitle} numberOfLines={2}>
                {course.description}
              </Text>
            </LinearGradient>
          </ImageBackground>
        </View>

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <View>
              <Text style={styles.metaLabel}>Format</Text>
              <Text style={styles.metaValue}>Live + On demand</Text>
            </View>
            <View>
              <Text style={styles.metaLabel}>Duration</Text>
              <Text style={styles.metaValue}>4 weeks</Text>
            </View>
            <View style={styles.priceBadge}>
              <Text style={styles.metaLabel}>Tuition</Text>
              <Text style={styles.price}>₹{course.price}</Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Inside the cohort</Text>
            <Text style={styles.sectionBody}>
              Weekly mentor office hours, async labs, and adaptive quizzes tuned to your
              track. Graduate with a deployable portfolio and verified certificate.
            </Text>
            <View style={styles.benefitGrid}>
              {[
                'Hands-on build weeks',
                'Peer mastermind pods',
                'AI feedback reports',
                'Career demo day',
              ].map((item) => (
                <View key={item} style={styles.benefitPill}>
                  <Ionicons name="sparkles" size={14} color={colors.secondary} />
                  <Text style={styles.benefitText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Curriculum breakdown</Text>
            {['Orientation & mindset', 'Systems design labs', 'Project acceleration', 'Demo + certification'].map(
              (step, index) => (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.stepIndex}>
                    <Text style={styles.stepIndexText}>{index + 1}</Text>
                  </View>
                  <View>
                    <Text style={styles.stepTitle}>{step}</Text>
                    <Text style={styles.stepSubtitle}>Live session • Guided assignment</Text>
                  </View>
                </View>
              ),
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {user?.role === 'STUDENT' && (
          <TouchableOpacity
            style={[styles.ctaButton, enrolled && styles.ctaButtonDisabled]}
            onPress={handleEnroll}
            disabled={enrolling || enrolled}
          >
            {enrolling ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.ctaText}>{enrolled ? 'Enrolled' : 'Enroll now'}</Text>
            )}
          </TouchableOpacity>
        )}
        {user?.role === 'ADMIN' && (
          <TouchableOpacity
            style={[styles.ctaButton, styles.secondaryCta]}
            onPress={() => navigation.navigate('EditCourse', { courseId })}
          >
            <Text style={styles.ctaText}>Edit course</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  errorText: {
    fontSize: 18,
    color: colors.error,
  },
  heroWrapper: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 360,
  },
  imageOverlay: {
    flex: 1,
    padding: 24,
    justifyContent: 'flex-end',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white + '22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroMetaRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.white + '20',
    marginRight: 12,
  },
  heroBadgeSuccess: {
    backgroundColor: colors.success,
  },
  heroBadgeText: {
    color: colors.white,
    fontSize: 12,
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 38,
    marginBottom: 12,
  },
  heroSubtitle: {
    color: colors.white,
    opacity: 0.85,
    fontSize: 15,
    lineHeight: 22,
  },
  content: {
    padding: 24,
    paddingBottom: 150,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  metaLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  priceBadge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'flex-start',
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  sectionBody: {
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 18,
  },
  benefitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  benefitPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  benefitText: {
    marginLeft: 8,
    color: colors.text,
    fontSize: 13,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepIndex: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  stepIndexText: {
    color: colors.text,
    fontWeight: '600',
  },
  stepTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  stepSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
  },
  ctaButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonDisabled: {
    backgroundColor: colors.success,
  },
  secondaryCta: {
    backgroundColor: colors.secondary,
  },
  ctaText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
