import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { CourseCard } from '../components/CourseCard';
import { courseAPI } from '../services/api';
import { Course } from '../types';
import { useAuthStore } from '../store/authStore';

export const HomeScreen = ({ navigation }: any) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getAll();
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCourses();
  };

  const renderHeader = () => (
    <View style={styles.heroSection}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroTopRow}>
          <TouchableOpacity style={styles.profileChip} onPress={() => navigation.navigate('Profile')}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.heroAvatar} />
            ) : (
              <View style={styles.heroAvatarFallback}>
                <Ionicons name="person" size={18} color={colors.white} />
              </View>
            )}
            <View>
              <Text style={styles.heroName}>{user?.name || 'Creator'}</Text>
              <Text style={styles.heroRole}>{(user?.role || 'student').toLowerCase()}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBadge} onPress={() => logout()}>
            <Ionicons name="log-out-outline" size={16} color={colors.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.badge}>
          <Ionicons name="flash" size={14} color={colors.white} />
          <Text style={styles.badgeText}>Realtime learning graph</Text>
        </View>
        <Text style={styles.heroTitle}>Hi {user?.name?.split(' ')[0] || 'Creator'},</Text>
        <Text style={styles.heroSubtitle}>
          {user?.role === 'ADMIN'
            ? 'You have cohort launches pending review.'
            : 'Pick up where you left off and keep shipping.'}
        </Text>
        <View style={styles.metricsRow}>
          <View style={[styles.metricTile, styles.metricTileSpacer]}>
            <Text style={styles.metricLabel}>Active cohorts</Text>
            <Text style={styles.metricValue}>{courses.length}</Text>
          </View>
          <View style={styles.metricTile}>
            <Text style={styles.metricLabel}>Completion rate</Text>
            <Text style={styles.metricValue}>92%</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.quickRow}>
        <TouchableOpacity
          style={[styles.quickCard, user?.role === 'ADMIN' && styles.quickCardSpacer]}
          onPress={() => navigation.navigate('MyCourses')}
        >
          <Ionicons name="play-circle" size={20} color={colors.secondary} />
          <View style={styles.quickCopy}>
            <Text style={styles.quickLabel}>Continue</Text>
            <Text style={styles.quickValue}>My Courses</Text>
          </View>
        </TouchableOpacity>
        {user?.role === 'ADMIN' && (
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => navigation.navigate('CreateCourse')}
          >
            <Ionicons name="add-circle" size={20} color={colors.accent} />
            <View style={styles.quickCopy}>
              <Text style={styles.quickLabel}>Launch</Text>
              <Text style={styles.quickValue}>New Course</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured programs</Text>
        <TouchableOpacity>
          <Text style={styles.sectionLink}>View all</Text>
        </TouchableOpacity>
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
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CourseCard
            course={item}
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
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
            <Text style={styles.emptyText}>No courses available</Text>
            <Text style={styles.emptySubtext}>Build your first track to populate the feed.</Text>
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
    paddingBottom: 120,
  },
  heroSection: {
    paddingTop: 60,
    paddingBottom: 24,
  },
  heroCard: {
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  heroAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  heroAvatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.white + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  heroRole: {
    color: colors.white,
    opacity: 0.7,
    textTransform: 'capitalize',
    fontSize: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.white + '18',
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  logoutBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.white + '55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
  },
  heroSubtitle: {
    color: colors.white,
    opacity: 0.8,
    lineHeight: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    marginTop: 24,
  },
  metricTile: {
    flex: 1,
    backgroundColor: colors.white + '10',
    padding: 16,
    borderRadius: 20,
  },
  metricTileSpacer: {
    marginRight: 12,
  },
  metricLabel: {
    color: colors.white,
    opacity: 0.8,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  quickRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glass,
  },
  quickCardSpacer: {
    marginRight: 12,
  },
  quickCopy: {
    marginLeft: 12,
  },
  quickLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  quickValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionLink: {
    fontSize: 13,
    color: colors.secondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
});
