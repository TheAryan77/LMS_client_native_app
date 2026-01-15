import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { courseAPI } from '../services/api';
import { Course } from '../types';

type NavigationProp = {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
};

export const ManageCoursesScreen = ({ navigation }: { navigation: NavigationProp }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    try {
      const response = await courseAPI.getAdminCourses();
      const payload = Array.isArray(response.data) ? response.data : response.data.courses;
      setCourses(payload ?? []);
    } catch (error) {
      console.error('Failed to load admin courses', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCourses();
  };

  const handlePublish = async (courseId: string) => {
    try {
      setPublishingId(courseId);
      await courseAPI.publish(courseId);
      await loadCourses();
    } catch (error) {
      console.error('Failed to publish course', error);
    } finally {
      setPublishingId(null);
    }
  };

  const renderCourse = ({ item }: { item: Course }) => {
    const isPublishing = publishingId === item.id;
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.description}</Text>
          </View>
          <View style={[styles.badge, item.isPublished ? styles.badgeSuccess : styles.badgeDraft]}>
            <Ionicons
              name={item.isPublished ? 'checkmark-circle' : 'time-outline'}
              size={14}
              color={item.isPublished ? colors.white : colors.warning}
            />
            <Text
              style={[
                styles.badgeText,
                item.isPublished ? styles.badgeTextSuccess : styles.badgeTextDraft
              ]}
            >
              {item.isPublished ? 'Published' : 'Draft'}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View>
            <Text style={styles.metaLabel}>Price</Text>
            <Text style={styles.metaValue}>₹{item.price}</Text>
          </View>
          <View>
            <Text style={styles.metaLabel}>Created</Text>
            <Text style={styles.metaValue}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        <Text style={styles.assignmentMeta}>
          {item.assignments?.length
            ? `Assigned to ${item.assignments.length} teacher${item.assignments.length > 1 ? 's' : ''}`
            : 'No teacher assigned yet'}
        </Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
          >
            <Text style={styles.secondaryButtonText}>Preview</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('AssignCourse', { courseId: item.id, courseTitle: item.title })}
          >
            <Text style={styles.secondaryButtonText}>Assign</Text>
          </TouchableOpacity>
          {!item.isPublished && (
            <TouchableOpacity
              style={[styles.primaryButton, isPublishing && styles.primaryButtonDisabled]}
              onPress={() => handlePublish(item.id)}
              disabled={isPublishing}
            >
              {isPublishing ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryButtonText}>Publish</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const listHeader = (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerTitle}>Your Courses</Text>
        <Text style={styles.headerSubtitle}>
          Track drafts, publish cohorts, and jump into previews instantly.
        </Text>
      </View>
      <TouchableOpacity style={styles.createButton} onPress={() => navigation.navigate('CreateCourse')}>
        <Ionicons name="add" size={18} color={colors.white} />
        <Text style={styles.createButtonText}>New Course</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  return (
    <FlatList
      data={courses}
      keyExtractor={(item) => item.id}
      renderItem={renderCourse}
      contentContainerStyle={styles.list}
      ListHeaderComponent={listHeader}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="albums-outline" size={42} color={colors.textSecondary} />
          <Text style={styles.emptyTitle}>No courses yet</Text>
          <Text style={styles.emptySubtitle}>Launch your first program to see it listed here.</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    color: colors.text,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 20,
  },
  createButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  createButtonText: {
    color: colors.white,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 4,
    maxWidth: '90%',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  badgeSuccess: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  badgeDraft: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  badgeText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
  },
  badgeTextSuccess: {
    color: colors.white,
  },
  badgeTextDraft: {
    color: colors.warning,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    columnGap: 12,
  },
  primaryButton: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '700',
  },
  secondaryButton: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.glass,
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: '600',
  },
  assignmentMeta: {
    color: colors.textSecondary,
    marginBottom: 16,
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
  },
});
