import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { courseAPI } from '../services/api';
import { Course, Lecture, Quiz, Subject } from '../types';

interface StudyScreenProps {
  route: { params: { courseId: string } };
  navigation: any;
}

export const CourseStudyScreen = ({ route, navigation }: StudyScreenProps) => {
  const { courseId } = route.params;
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourseContent = useCallback(async () => {
    try {
      const response = await courseAPI.getContent(courseId);
      setCourse(response.data);
      setError(null);
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Unable to load course content';
      setError(message);
      if (err?.response?.status === 403) {
        Alert.alert('Access restricted', message);
        navigation.goBack();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [courseId, navigation]);

  useEffect(() => {
    fetchCourseContent();
  }, [fetchCourseContent]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCourseContent();
  };

  const handleQuizPress = useCallback(
    (quiz: Quiz, subject: Subject) => {
      if (!course) {
        return;
      }

      navigation.navigate('QuizPractice', {
        quiz,
        subjectName: subject.name,
        courseTitle: course.title,
      });
    },
    [course, navigation],
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'Course not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchCourseContent}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const subjects = course.subjects ?? [];

  const renderLectures = (lectures: Lecture[]) => {
    if (!lectures?.length) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="videocam-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>Lectures will appear here</Text>
        </View>
      );
    }

    return lectures.map((lecture) => (
      <View key={lecture.id} style={styles.contentRow}>
        <View style={styles.contentIcon}>
          <Ionicons name="play" size={16} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contentTitle}>{lecture.title}</Text>
          <Text style={styles.contentSubtitle}>Lesson {lecture.order || 1}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </View>
    ));
  };

  const renderQuizzes = (subject: Subject) => {
    const quizzes = subject.quizzes || [];

    if (!quizzes.length) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="help-circle-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>Quizzes unlock as you progress</Text>
        </View>
      );
    }

    return quizzes.map((quiz) => (
      <TouchableOpacity
        key={quiz.id}
        style={styles.quizCard}
        onPress={() => handleQuizPress(quiz, subject)}
        activeOpacity={0.8}
      >
        <View style={styles.contentIcon}>
          <Ionicons name="flash" size={16} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contentTitle}>{quiz.title}</Text>
          <Text style={styles.contentSubtitle}>
            {quiz.questions?.length || 0} question{quiz.questions?.length === 1 ? '' : 's'}
          </Text>
        </View>
        <Text style={styles.quizCta}>Practice</Text>
      </TouchableOpacity>
    ));
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <View style={styles.heroWrapper}>
          <ImageBackground
            source={{
              uri:
                course.imageUrl ||
                'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=60',
            }}
            style={styles.heroImage}
          >
            <LinearGradient colors={["rgba(4,7,20,0.4)", "rgba(4,7,20,0.95)"]} style={styles.heroOverlay}>
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={20} color={colors.white} />
              </TouchableOpacity>
              <Text style={styles.heroLabel}>Study mode</Text>
              <Text style={styles.heroTitle}>{course.title}</Text>
              <Text style={styles.heroSubtitle}>{course.description}</Text>
              <View style={styles.heroMetaRow}>
                <Ionicons name="book-outline" size={16} color={colors.white} />
                <Text style={styles.heroMetaText}>{subjects.length} learning tracks</Text>
              </View>
            </LinearGradient>
          </ImageBackground>
        </View>

        <View style={styles.sectionIntro}>
          <Text style={styles.sectionHeading}>Course outline</Text>
          <Text style={styles.sectionCopy}>
            Work through each subject chronologically. Lectures unlock the concepts, quizzes reinforce
            the mental models.
          </Text>
        </View>

        {subjects.map((subject: Subject) => (
          <View key={subject.id} style={styles.subjectCard}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectTitle}>{subject.name}</Text>
              {subject.teacher && (
                <View style={styles.teacherPill}>
                  <Ionicons name="person-circle" size={16} color={colors.secondary} />
                  <Text style={styles.teacherName}>{subject.teacher.name}</Text>
                </View>
              )}
            </View>

            <Text style={styles.blockLabel}>Lectures</Text>
            {renderLectures(subject.lectures || [])}

            <Text style={[styles.blockLabel, styles.blockLabelSpacing]}>Quizzes</Text>
            {renderQuizzes(subject)}
          </View>
        ))}

        {!subjects.length && (
          <View style={styles.emptyStateCard}>
            <Ionicons name="construct-outline" size={28} color={colors.textSecondary} />
            <Text style={styles.emptyStateHeadline}>Content in progress</Text>
            <Text style={styles.emptyStateCaption}>
              Your instructors are still building this course. Check back soon for lectures and quizzes.
            </Text>
          </View>
        )}
      </ScrollView>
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
    padding: 32,
    backgroundColor: colors.background,
  },
  errorText: {
    color: colors.error,
    fontSize: 16,
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.white,
    fontWeight: '600',
  },
  heroWrapper: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    marginBottom: 24,
  },
  heroImage: {
    width: '100%',
    height: 300,
  },
  heroOverlay: {
    flex: 1,
    padding: 24,
    justifyContent: 'flex-end',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white + '22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroLabel: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginBottom: 6,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: colors.white,
    opacity: 0.8,
    lineHeight: 20,
    marginBottom: 16,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroMetaText: {
    color: colors.white,
    marginLeft: 8,
  },
  sectionIntro: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionHeading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionCopy: {
    color: colors.textSecondary,
    lineHeight: 22,
  },
  subjectCard: {
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 18,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  teacherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  teacherName: {
    marginLeft: 6,
    color: colors.textSecondary,
    fontSize: 13,
  },
  blockLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  blockLabelSpacing: {
    marginTop: 16,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.glass,
  },
  contentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contentTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  contentSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  quizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.glass,
  },
  quizCta: {
    color: colors.secondary,
    fontWeight: '700',
  },
  emptyState: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyStateText: {
    marginLeft: 10,
    color: colors.textSecondary,
  },
  emptyStateCard: {
    marginHorizontal: 24,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    backgroundColor: colors.surface,
    alignItems: 'center',
    marginBottom: 40,
  },
  emptyStateHeadline: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyStateCaption: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
});
