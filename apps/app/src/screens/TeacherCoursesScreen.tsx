import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { teacherAPI } from '../services/api';
import { CourseAssignment } from '../types';

type Props = {
  navigation: any;
};

export const TeacherCoursesScreen = ({ navigation }: Props) => {
  const [assignments, setAssignments] = useState<CourseAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAssignments = useCallback(async () => {
    try {
      const response = await teacherAPI.getAssignedCourses();
      setAssignments(response.data?.assignments ?? []);
    } catch (error) {
      console.error('Failed to load assigned courses', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const onRefresh = () => {
    setRefreshing(true);
    loadAssignments();
  };

  const renderAssignment = ({ item }: { item: CourseAssignment }) => {
    const course = item.course;

    if (!course) {
      return null;
    }

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('CourseDetail', { courseId: course.id })}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{course.title}</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </View>
        <Text style={styles.cardBody}>{course.description}</Text>
        <View style={styles.cardMetaRow}>
          <Text style={styles.cardMeta}>Assigned {new Date(item.assignedAt).toLocaleDateString()}</Text>
          <Text style={styles.cardMeta}>{course.isPublished ? 'Published' : 'Draft'}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={assignments}
        keyExtractor={(item) => item.id}
        renderItem={renderAssignment}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerLabel}>Instructor view</Text>
            <Text style={styles.headerTitle}>Assigned cohorts</Text>
            <Text style={styles.headerSubtitle}>
              Track the programs you own and jump straight into course detail pages.
            </Text>
            <TouchableOpacity style={styles.manageButton} onPress={() => navigation.navigate('TeacherSubjects')}>
              <Ionicons name="create-outline" size={16} color={colors.white} />
              <Text style={styles.manageButtonText}>Manage subjects & quizzes</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={42} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No courses assigned</Text>
            <Text style={styles.emptySubtitle}>Your admin can assign cohorts to you from the manage area.</Text>
          </View>
        }
      />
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
  list: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerLabel: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 26,
    color: colors.text,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  manageButton: {
    alignSelf: 'flex-start',
    marginTop: 16,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  manageButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  cardBody: {
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardMeta: {
    color: colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    rowGap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
});
