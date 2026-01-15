import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { CourseCard } from '../components/CourseCard';
import { enrollmentAPI } from '../services/api';
import { Enrollment } from '../types';
import { useAuthStore } from '../store/authStore';

export const MyCoursesScreen = ({ navigation }: any) => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const user = useAuthStore((state) => state.user);

  const fetchEnrollments = async () => {
    try {
      const response = await enrollmentAPI.getMyCourses();
      setEnrollments(response.data);
    } catch (error) {
      console.error('Failed to fetch enrollments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEnrollments();
  };

  const renderHeader = () => (
    <View style={styles.heroWrap}>
      <LinearGradient
        colors={[colors.card, colors.surface]}
        style={styles.heroBlock}
      >
        <Text style={styles.heroHeading}>My Learning Stack</Text>
        <Text style={styles.heroCopy}>
          {enrollments.length} active {enrollments.length === 1 ? 'track' : 'tracks'} with daily reminders set.
        </Text>
        <View style={styles.heroStatsRow}>
          <View style={[styles.heroStat, styles.heroStatSpacer]}>
            <Text style={styles.statLabel}>Hours logged</Text>
            <Text style={styles.statValue}>48</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.statLabel}>Certificates</Text>
            <Text style={styles.statValue}>3</Text>
          </View>
        </View>
      </LinearGradient>
      <View style={styles.filtersRow}>
        {['All', 'Live', 'Completed'].map((filter, index) => (
          <View
            key={filter}
            style={[styles.filterChip, index === 0 && styles.filterChipActive]}
          >
            <Ionicons
              name={index === 0 ? 'planet' : 'ellipse-outline'}
              size={12}
              color={index === 0 ? colors.white : colors.textSecondary}
            />
            <Text
              style={[
                styles.filterText,
                index === 0 && styles.filterTextActive,
              ]}
            >
              {filter}
            </Text>
          </View>
        ))}
      </View>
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
    <View style={styles.container}>
      <FlatList
        data={enrollments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CourseCard
            course={item.course}
            onPress={() =>
              navigation.navigate(
                user?.role === 'STUDENT' ? 'CourseStudy' : 'CourseDetail',
                { courseId: item.courseId },
              )
            }
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No courses enrolled yet</Text>
            <Text style={styles.emptySubtext}>
              Browse courses and start learning!
            </Text>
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
    paddingBottom: 100,
  },
  heroWrap: {
    paddingTop: 60,
    paddingBottom: 16,
  },
  heroBlock: {
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    marginBottom: 16,
  },
  heroHeading: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  heroCopy: {
    color: colors.textSecondary,
    marginBottom: 20,
    lineHeight: 22,
  },
  heroStatsRow: {
    flexDirection: 'row',
  },
  heroStat: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroStatSpacer: {
    marginRight: 12,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 22,
    color: colors.text,
    fontWeight: '700',
  },
  filtersRow: {
    flexDirection: 'row',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 13,
    marginLeft: 8,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.white,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
