import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { teacherAPI } from '../services/api';

type QuestionDraft = {
  text: string;
  options: string[];
  correctOption: number;
};

type Props = {
  navigation: any;
  route: { params: { subjectId: string; subjectName: string } };
};

const createBlankQuestion = (): QuestionDraft => ({
  text: '',
  options: ['', '', '', ''],
  correctOption: 0,
});

export const CreateQuizScreen = ({ navigation, route }: Props) => {
  const { subjectId, subjectName } = route.params;
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionDraft[]>([createBlankQuestion()]);
  const [loading, setLoading] = useState(false);

  const updateQuestion = (index: number, updater: (question: QuestionDraft) => QuestionDraft) => {
    setQuestions((prev) => prev.map((question, idx) => (idx === index ? updater(question) : question)));
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createBlankQuestion()]);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please add a quiz title before publishing.');
      return;
    }

    const preparedQuestions = questions
      .map((question) => ({
        text: question.text.trim(),
        options: question.options.map((option) => option.trim()).filter((option) => option.length > 0),
        correctOption: question.correctOption,
      }))
      .filter((question) => question.text && question.options.length >= 2);

    const invalidQuestion = preparedQuestions.some(
      (question) => question.correctOption >= question.options.length
    );

    if (!preparedQuestions.length || invalidQuestion) {
      Alert.alert('Incomplete quiz', 'Each question needs a prompt, two options, and a valid answer.');
      return;
    }

    setLoading(true);
    try {
      const quizResponse = await teacherAPI.createQuiz(subjectId, { title: title.trim() });
      const quiz = quizResponse.data?.quiz;

      if (!quiz?.id) {
        throw new Error('Quiz id missing');
      }

      await teacherAPI.addQuizQuestions(quiz.id, preparedQuestions);
      Alert.alert('Quiz published', 'Questions saved with the new quiz.', [
        {
          text: 'Back to subjects',
          onPress: () => navigation.goBack(),
        },
      ]);
      setTitle('');
      setQuestions([createBlankQuestion()]);
    } catch (error) {
      console.error('Failed to create quiz', error);
      Alert.alert('Error', 'Unable to save quiz right now.');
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
        <Text style={styles.title}>Craft a quiz</Text>
        <Text style={styles.subtitle}>Ship fast assessments with a couple of prompts and choices.</Text>

        <View style={styles.card}>
          <View style={styles.inputBlock}>
            <Text style={styles.inputLabel}>Quiz title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Chapter 3 checkpoint"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {questions.map((question, index) => (
            <View key={`question-${index}`} style={styles.questionBlock}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionTitle}>Question {index + 1}</Text>
              </View>
              <TextInput
                style={[styles.input, styles.questionInput]}
                value={question.text}
                onChangeText={(value) =>
                  updateQuestion(index, (q) => ({ ...q, text: value }))
                }
                placeholder="What is velocity?"
                placeholderTextColor={colors.textSecondary}
              />
              {question.options.map((option, optionIndex) => (
                <TouchableOpacity
                  key={`option-${optionIndex}`}
                  style={styles.optionRow}
                  onPress={() =>
                    updateQuestion(index, (q) => ({
                      ...q,
                      correctOption: optionIndex,
                    }))
                  }
                >
                  <Ionicons
                    name={question.correctOption === optionIndex ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={question.correctOption === optionIndex ? colors.secondary : colors.textSecondary}
                  />
                  <TextInput
                    style={[styles.input, styles.optionInput]}
                    value={option}
                    onChangeText={(value) =>
                      updateQuestion(index, (q) => {
                        const nextOptions = [...q.options];
                        nextOptions[optionIndex] = value;
                        return { ...q, options: nextOptions };
                      })
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    placeholderTextColor={colors.textSecondary}
                  />
                </TouchableOpacity>
              ))}
            </View>
          ))}

          <TouchableOpacity style={styles.addButton} onPress={handleAddQuestion}>
            <Ionicons name="add-circle-outline" size={18} color={colors.secondary} />
            <Text style={styles.addButtonText}>Add question</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <View style={styles.primaryContent}>
              <Ionicons name="sparkles" size={18} color={colors.white} />
              <Text style={styles.primaryText}>Publish quiz</Text>
            </View>
          )}
        </TouchableOpacity>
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
    marginBottom: 24,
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
    padding: 14,
    color: colors.text,
  },
  questionBlock: {
    marginBottom: 24,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionTitle: {
    color: colors.text,
    fontWeight: '700',
  },
  questionInput: {
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionInput: {
    flex: 1,
    marginLeft: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.glass,
    borderRadius: 16,
    paddingVertical: 12,
  },
  addButtonText: {
    color: colors.secondary,
    fontWeight: '600',
    marginLeft: 8,
  },
  primaryButton: {
    backgroundColor: colors.secondary,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  primaryText: {
    color: colors.white,
    fontWeight: '700',
  },
});
