import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { teacherAPI } from '../services/api';
import { Subject } from '../types';

type Props = {
  navigation: any;
};

export const TeacherSubjectsScreen = ({ navigation }: Props) => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubjects = useCallback(async () => {
    try {
      const response = await teacherAPI.getSubjects();
      setSubjects(response.data?.subjects ?? []);
    } catch (error: any) {
      if (error?.response?.status === 404) {
        setSubjects([]);
      } else {
        console.error('Failed to load subjects', error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSubjects();
  };

  const renderSubject = ({ item }: { item: Subject }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>{item.course?.title || 'Course pending'}</Text>
        </View>
        <View style={styles.pill}>
          <Ionicons name="layers-outline" size={14} color={colors.secondary} />
          <Text style={styles.pillText}>Subject</Text>
        </View>
      </View>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('UploadLecture', { subjectId: item.id, subjectName: item.name })}
        >
          <Ionicons name="cloud-upload-outline" size={16} color={colors.secondary} />
          <Text style={styles.secondaryButtonText}>Upload lecture</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('CreateQuiz', { subjectId: item.id, subjectName: item.name })}
        >
          <Ionicons name="help-circle-outline" size={16} color={colors.white} />
          <Text style={styles.primaryButtonText}>Create quiz</Text>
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
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={renderSubject}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerLabel}>Teach</Text>
            <Text style={styles.headerTitle}>Your active subjects</Text>
            <Text style={styles.headerSubtitle}>
              Jump into a subject to upload new lectures or drop assessments.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="color-wand-outline" size={42} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No subjects yet</Text>
            <Text style={styles.emptySubtitle}>Admin assignments will show here automatically.</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 18,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.glass,
    backgroundColor: colors.surface,
  },
  pillText: {
    color: colors.secondary,
    marginLeft: 6,
    fontWeight: '600',
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 8,
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.glass,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 8,
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: '600',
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
