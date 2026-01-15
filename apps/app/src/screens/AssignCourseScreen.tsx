import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { adminAPI } from '../services/api';
import { User } from '../types';

type Props = {
  navigation: any;
  route: { params: { courseId: string; courseTitle: string } };
};

export const AssignCourseScreen = ({ navigation, route }: Props) => {
  const { courseId, courseTitle } = route.params;
  const [teachers, setTeachers] = useState<User[]>([]);
  const [assignedTeacherIds, setAssignedTeacherIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assigningId, setAssigningId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [teacherResponse, assignmentResponse] = await Promise.all([
        adminAPI.getTeachers(),
        adminAPI.getCourseAssignments(courseId),
      ]);

      const teacherList = teacherResponse.data?.teachers ?? [];
      const assignments = assignmentResponse.data?.assignments ?? [];

      setTeachers(teacherList);
      setAssignedTeacherIds(assignments.map((assignment: any) => assignment.teacherId));
    } catch (error) {
      console.error('Failed to load teachers', error);
      Alert.alert('Error', 'Unable to load teachers right now.');
    }
  }, [courseId]);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleAssign = async (teacherId: string) => {
    try {
      setAssigningId(teacherId);
      await adminAPI.assignTeacherToCourse(courseId, teacherId);
      setAssignedTeacherIds((prev) => (prev.includes(teacherId) ? prev : [...prev, teacherId]));
      Alert.alert('Success', 'Teacher assignment updated.');
    } catch (error) {
      console.error('Failed to assign teacher', error);
      Alert.alert('Error', 'Unable to assign this teacher.');
    } finally {
      setAssigningId(null);
    }
  };

  const renderTeacher = ({ item }: { item: User }) => {
    const isAssigned = assignedTeacherIds.includes(item.id);
    const isLoading = assigningId === item.id;

    return (
      <View style={styles.teacherCard}>
        <View>
          <Text style={styles.teacherName}>{item.name}</Text>
          <Text style={styles.teacherEmail}>{item.email}</Text>
        </View>
        <TouchableOpacity
          style={[styles.assignButton, isAssigned && styles.assignButtonAssigned]}
          disabled={isAssigned || isLoading}
          onPress={() => handleAssign(item.id)}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <View style={styles.assignContent}>
              <Ionicons
                name={isAssigned ? 'checkmark-circle' : 'person-add-outline'}
                size={16}
                color={isAssigned ? colors.white : colors.secondary}
              />
              <Text
                style={[styles.assignText, isAssigned && styles.assignTextAssigned]}
              >
                {isAssigned ? 'Assigned' : 'Assign'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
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
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Assign teachers</Text>
          <Text style={styles.headerSubtitle}>{courseTitle}</Text>
        </View>
      </View>

      <FlatList
        data={teachers}
        keyExtractor={(item) => item.id}
        renderItem={renderTeacher}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={42} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No teachers available</Text>
            <Text style={styles.emptySubtitle}>Invite teachers to the platform to assign this course.</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    color: colors.text,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  teacherCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  teacherName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  teacherEmail: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  assignButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  assignButtonAssigned: {
    backgroundColor: colors.secondary,
  },
  assignContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignText: {
    color: colors.secondary,
    marginLeft: 6,
    fontWeight: '600',
  },
  assignTextAssigned: {
    color: colors.white,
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
