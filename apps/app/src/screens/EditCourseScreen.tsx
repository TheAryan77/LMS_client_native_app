import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { adminAPI, courseAPI } from '../services/api';
import { Course, Subject, User } from '../types';

interface Props {
  navigation: any;
  route: { params: { courseId: string } };
}

type TeacherPickerMode = 'create' | 'assign';

export const EditCourseScreen = ({ navigation, route }: Props) => {
  const { courseId } = route.params;
  const [course, setCourse] = useState<Course | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [subjectName, setSubjectName] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
  const [creatingSubject, setCreatingSubject] = useState(false);

  const [teacherPickerVisible, setTeacherPickerVisible] = useState(false);
  const [teacherPickerMode, setTeacherPickerMode] = useState<TeacherPickerMode>('create');
  const [subjectForAssignment, setSubjectForAssignment] = useState<Subject | null>(null);

  const loadData = useCallback(async () => {
    try {
      setRefreshing(true);
      const [courseRes, subjectRes, teacherRes] = await Promise.all([
        courseAPI.getById(courseId),
        adminAPI.getCourseSubjects(courseId),
        adminAPI.getTeachers(),
      ]);
      setCourse(courseRes.data);
      setSubjects(subjectRes.data?.subjects ?? []);
      setTeachers(teacherRes.data?.teachers ?? []);
    } catch (error) {
      console.error('Failed to load course editor data', error);
      Alert.alert('Error', 'Unable to load course details right now.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateSubject = async () => {
    if (!subjectName.trim() || !selectedTeacher) {
      Alert.alert('Missing info', 'Provide a subject name and teacher.');
      return;
    }
    setCreatingSubject(true);
    try {
      await adminAPI.createSubject(courseId, {
        name: subjectName.trim(),
        teacherId: selectedTeacher.id,
      });
      setSubjectName('');
      setSelectedTeacher(null);
      await loadData();
      Alert.alert('Subject created', 'Teacher assigned successfully.');
    } catch (error) {
      console.error('Failed to create subject', error);
      Alert.alert('Error', 'Could not create subject.');
    } finally {
      setCreatingSubject(false);
    }
  };

  const openTeacherPicker = (mode: TeacherPickerMode, subject?: Subject) => {
    setTeacherPickerMode(mode);
    setSubjectForAssignment(subject ?? null);
    setTeacherPickerVisible(true);
  };

  const handleTeacherSelect = async (teacher: User) => {
    if (teacherPickerMode === 'assign' && subjectForAssignment) {
      try {
        await adminAPI.assignTeacherToSubject(subjectForAssignment.id, teacher.id);
        await loadData();
        Alert.alert('Assignment updated', `${subjectForAssignment.name} now taught by ${teacher.name}.`);
      } catch (error) {
        console.error('Failed to assign teacher', error);
        Alert.alert('Error', 'Unable to assign this teacher.');
      }
    } else {
      setSelectedTeacher(teacher);
    }
    setTeacherPickerVisible(false);
    setSubjectForAssignment(null);
  };

  const selectedTeacherLabel = useMemo(() => selectedTeacher?.name ?? 'Select a teacher', [selectedTeacher]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.emptyTitle}>Course not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <Text style={styles.pageLabel}>Editing</Text>
        <Text style={styles.pageTitle}>{course.title}</Text>
        <Text style={styles.pageSubtitle}>Manage subjects and instructor assignments for this cohort.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Create subject</Text>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Subject name</Text>
            <TextInput
              style={styles.input}
              placeholder="Module title"
              placeholderTextColor={colors.textSecondary}
              value={subjectName}
              onChangeText={setSubjectName}
            />
          </View>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Assign teacher</Text>
            <TouchableOpacity style={styles.selector} onPress={() => openTeacherPicker('create')}>
              <Text style={styles.selectorText}>{selectedTeacherLabel}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.primaryButton, creatingSubject && styles.buttonDisabled]}
            onPress={handleCreateSubject}
            disabled={creatingSubject}
          >
            {creatingSubject ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Create subject</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Existing subjects</Text>
          {subjects.length === 0 ? (
            <Text style={styles.emptySubtitle}>No subjects yet. Create one above.</Text>
          ) : (
            subjects.map((subject) => (
              <View key={subject.id} style={styles.subjectRow}>
                <View>
                  <Text style={styles.subjectName}>{subject.name}</Text>
                  <Text style={styles.subjectMeta}>
                    {subject.teacher?.name ? `Teacher • ${subject.teacher.name}` : 'Teacher not assigned'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => openTeacherPicker('assign', subject)}
                >
                  <Ionicons name="swap-horizontal" size={16} color={colors.secondary} />
                  <Text style={styles.secondaryButtonText}>Assign</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={teacherPickerVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select teacher</Text>
              <TouchableOpacity onPress={() => setTeacherPickerVisible(false)}>
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
            {teachers.length === 0 ? (
              <Text style={styles.emptySubtitle}>No teachers available.</Text>
            ) : (
              <FlatList
                data={teachers}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.teacherRow}
                    onPress={() => handleTeacherSelect(item)}
                  >
                    <View>
                      <Text style={styles.teacherName}>{item.name}</Text>
                      <Text style={styles.teacherEmail}>{item.email}</Text>
                    </View>
                    {subjectForAssignment?.teacherId === item.id || selectedTeacher?.id === item.id ? (
                      <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
                    ) : null}
                  </TouchableOpacity>
                )}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  pageLabel: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 6,
  },
  pageSubtitle: {
    color: colors.textSecondary,
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  inputBlock: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
    color: colors.text,
  },
  selector: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorText: {
    color: colors.text,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: colors.secondary,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.glass,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  subjectName: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  subjectMeta: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glass,
    paddingHorizontal: 12,
    paddingVertical: 8,
    columnGap: 6,
  },
  secondaryButtonText: {
    color: colors.secondary,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 18,
  },
  teacherRow: {
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  teacherName: {
    color: colors.text,
    fontWeight: '600',
  },
  teacherEmail: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  separator: {
    height: 1,
    backgroundColor: colors.glass,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: colors.textSecondary,
  },
});
