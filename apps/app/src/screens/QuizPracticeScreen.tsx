import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { Quiz } from '../types';

type Props = {
  route: {
    params: {
      quiz: Quiz;
      courseTitle: string;
      subjectName: string;
    };
  };
  navigation: any;
};

export const QuizPracticeScreen = ({ route, navigation }: Props) => {
  const { quiz, courseTitle, subjectName } = route.params;
  const questions = quiz.questions || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  if (!questions.length) {
    return (
      <View style={styles.emptyContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.white} />
        </TouchableOpacity>
        <Ionicons name="alert-circle" size={32} color={colors.textSecondary} />
        <Text style={styles.emptyHeadline}>Quiz has no questions yet</Text>
        <Text style={styles.emptyCopy}>Check back later once your instructor publishes questions.</Text>
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  const handleOptionPress = (optionIndex: number) => {
    if (!currentQuestion || completed) {
      return;
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const guardSelection = () => {
    if (!currentQuestion) {
      return false;
    }

    if (answers[currentQuestion.id] === undefined) {
      Alert.alert('Choose an answer', 'Select an option to continue.');
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!guardSelection()) {
      return;
    }

    if (currentIndex === questions.length - 1) {
      setCompleted(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (completed || currentIndex === 0) {
      return;
    }

    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const resetQuiz = () => {
    setAnswers({});
    setCompleted(false);
    setCurrentIndex(0);
  };

  const score = useMemo(() => {
    const total = questions.length;
    const correct = questions.reduce((sum, question) => {
      const response = answers[question.id];
      return sum + (response === question.correctOption ? 1 : 0);
    }, 0);

    const percent = total ? Math.round((correct / total) * 100) : 0;
    return { correct, total, percent };
  }, [answers, questions]);

  const renderQuestionView = () => (
    <>
      <View style={styles.metaHeader}>
        <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.white} />
        </TouchableOpacity>
        <View>
          <Text style={styles.metaEyebrow}>{courseTitle}</Text>
          <Text style={styles.metaTitle}>{quiz.title}</Text>
          <Text style={styles.metaSubtitle}>{subjectName}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <View style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <Text style={styles.questionIndex}>Question {currentIndex + 1}</Text>
          <Text style={styles.questionTotal}>/{questions.length}</Text>
        </View>
        <Text style={styles.questionText}>{currentQuestion?.text}</Text>

        <View style={styles.optionsBlock}>
          {currentQuestion?.options?.map((option, index) => {
            const isSelected = selectedOption === index;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                onPress={() => handleOptionPress(index)}
                activeOpacity={0.9}
              >
                <View style={[styles.optionRadio, isSelected && styles.optionRadioSelected]}>
                  {isSelected && <Ionicons name="checkmark" size={14} color={colors.white} />}
                </View>
                <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.controlButton, currentIndex === 0 && styles.controlButtonDisabled]}
          disabled={currentIndex === 0}
          onPress={handlePrev}
        >
          <Ionicons name="arrow-back" size={16} color={currentIndex === 0 ? colors.textSecondary : colors.white} />
          <Text style={[styles.controlButtonText, currentIndex === 0 && styles.controlTextDisabled]}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.controlButton, styles.controlButtonPrimary]} onPress={handleNext}>
          <Text style={styles.primaryButtonText}>
            {currentIndex === questions.length - 1 ? 'Finish quiz' : 'Next question'}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={colors.background} />
        </TouchableOpacity>
      </View>
    </>
  );

  const renderSummaryView = () => (
    <>
      <View style={styles.metaHeader}>
        <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color={colors.white} />
        </TouchableOpacity>
        <View>
          <Text style={styles.metaEyebrow}>{courseTitle}</Text>
          <Text style={styles.metaTitle}>{quiz.title}</Text>
          <Text style={styles.metaSubtitle}>Review answers</Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryEyebrow}>Score achieved</Text>
        <Text style={styles.summaryScore}>{score.percent}%</Text>
        <Text style={styles.summaryCopy}>
          {score.correct} out of {score.total} answers were correct.
        </Text>
        <View style={styles.summaryActions}>
          <TouchableOpacity style={[styles.controlButton, styles.controlButtonPrimary]} onPress={resetQuiz}>
            <Text style={styles.primaryButtonText}>Retake quiz</Text>
            <Ionicons name="refresh" size={16} color={colors.background} />
          </TouchableOpacity>
        </View>
      </View>

      {questions.map((question, index) => {
        const response = answers[question.id];
        const isCorrect = response === question.correctOption;
        const statusColor = isCorrect ? colors.success : colors.error;
        const statusIcon = isCorrect ? 'checkmark-circle' : 'close-circle';
        return (
          <View key={question.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewTitle}>Question {index + 1}</Text>
              <Ionicons name={statusIcon as any} size={20} color={statusColor} />
            </View>
            <Text style={styles.reviewPrompt}>{question.text}</Text>
            <Text style={styles.reviewAnswerLabel}>Your answer</Text>
            <Text style={[styles.reviewAnswerValue, { color: statusColor }]}>
              {response !== undefined ? question.options?.[response] : 'Not answered'}
            </Text>
            {!isCorrect && (
              <>
                <Text style={styles.reviewAnswerLabel}>Correct answer</Text>
                <Text style={styles.reviewAnswerValue}>{question.options?.[question.correctOption]}</Text>
              </>
            )}
          </View>
        );
      })}
    </>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {completed ? renderSummaryView() : renderQuestionView()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 80,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyHeadline: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyCopy: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 24,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  metaEyebrow: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  metaTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  metaSubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
  },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionIndex: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  questionTotal: {
    color: colors.textSecondary,
    marginLeft: 4,
  },
  questionText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
    marginBottom: 16,
  },
  optionsBlock: {
    marginTop: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  optionRowSelected: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary + '22',
  },
  optionRadio: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionRadioSelected: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary,
  },
  optionText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
  },
  optionTextSelected: {
    color: colors.text,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 18,
    backgroundColor: colors.surface,
    flex: 1,
  },
  controlButtonDisabled: {
    opacity: 0.4,
  },
  controlButtonPrimary: {
    backgroundColor: colors.secondary,
    marginLeft: 12,
  },
  controlButtonText: {
    color: colors.white,
    fontWeight: '600',
    marginLeft: 8,
  },
  controlTextDisabled: {
    color: colors.textSecondary,
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.glass,
    marginBottom: 20,
  },
  summaryEyebrow: {
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  summaryScore: {
    color: colors.text,
    fontSize: 48,
    fontWeight: '800',
    marginTop: 8,
  },
  summaryCopy: {
    color: colors.textSecondary,
    marginTop: 8,
  },
  summaryActions: {
    marginTop: 16,
  },
  reviewCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.glass,
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewTitle: {
    color: colors.text,
    fontWeight: '600',
  },
  reviewPrompt: {
    color: colors.text,
    fontSize: 16,
    marginBottom: 12,
    lineHeight: 22,
  },
  reviewAnswerLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  reviewAnswerValue: {
    color: colors.text,
    fontSize: 15,
    marginBottom: 8,
  },
});
