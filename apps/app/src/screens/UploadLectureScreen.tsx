import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { teacherAPI } from '../services/api';

type Props = {
  navigation: any;
  route: { params: { subjectId: string; subjectName: string } };
};

export const UploadLectureScreen = ({ navigation, route }: Props) => {
  const { subjectId, subjectName } = route.params;
  const [title, setTitle] = useState('');
  const [videoKey, setVideoKey] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !videoKey.trim()) {
      Alert.alert('Missing info', 'Please provide a title and video link.');
      return;
    }

    setLoading(true);
    try {
      await teacherAPI.createLecture(subjectId, {
        title: title.trim(),
        videoKey: videoKey.trim(),
      });
      Alert.alert('Lecture uploaded', 'Your video is now attached to the subject.', [
        {
          text: 'Back to subjects',
          onPress: () => navigation.goBack(),
        },
      ]);
      setTitle('');
      setVideoKey('');
    } catch (error) {
      console.error('Failed to upload lecture', error);
      Alert.alert('Error', 'Could not upload the lecture. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.label}>Subject</Text>
        <Text style={styles.subjectTitle}>{subjectName}</Text>
        <Text style={styles.title}>Upload lecture</Text>
        <Text style={styles.subtitle}>Keep your learners engaged with fresh drops anytime.</Text>

        <View style={styles.card}>
          <View style={styles.inputBlock}>
            <Text style={styles.inputLabel}>Lecture title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Week 2: Motion fundamentals"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
          <View style={styles.inputBlock}>
            <Text style={styles.inputLabel}>Video link / key</Text>
            <TextInput
              style={styles.input}
              value={videoKey}
              onChangeText={setVideoKey}
              placeholder="Upload URL or storage key"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
            />
          </View>
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <View style={styles.buttonContent}>
                <Ionicons name="cloud-upload-outline" size={18} color={colors.white} />
                <Text style={styles.buttonText}>Upload lecture</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingVertical: 40,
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
  label: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  subjectTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    padding: 20,
  },
  inputBlock: {
    marginBottom: 18,
  },
  inputLabel: {
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '700',
  },
});
