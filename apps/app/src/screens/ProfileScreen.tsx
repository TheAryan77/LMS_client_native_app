import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { userAPI } from '../services/api';

export const ProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const refreshUser = useAuthStore((state) => state.refreshUser);

  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [school, setSchool] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [board, setBoard] = useState('');

  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingRoleProfile, setSavingRoleProfile] = useState(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setAvatarUrl(user?.avatarUrl ?? '');
    setSchool(user?.studentProfile?.school ?? '');
    setClassLevel(user?.studentProfile?.class ?? '');
    setBoard(user?.studentProfile?.board ?? '');
    setExperience(user?.teacherProfile?.experience ?? '');
    setBio(user?.teacherProfile?.bio ?? '');
  }, [user]);

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Update profile', 'Name is required.');
      return;
    }

    setSavingProfile(true);
    try {
      await userAPI.updateProfile({
        name: name.trim(),
        avatarUrl: avatarUrl.trim(),
      });
      await refreshUser();
      Alert.alert('Profile updated', 'Your profile has been saved.');
    } catch (error) {
      console.error('Failed to update profile', error);
      Alert.alert('Error', 'Unable to save your profile right now.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveRoleProfile = async () => {
    setSavingRoleProfile(true);
    try {
      if (user.role === 'STUDENT') {
        if (!school.trim() || !classLevel.trim()) {
          Alert.alert('Update profile', 'School and class are required.');
          setSavingRoleProfile(false);
          return;
        }
        await userAPI.saveStudentProfile({
          school: school.trim(),
          class: classLevel.trim(),
          board: board.trim() || null,
        });
      } else if (user.role === 'TEACHER') {
        await userAPI.saveTeacherProfile({
          experience: experience.trim() || null,
          bio: bio.trim() || null,
        });
      }
      await refreshUser();
      Alert.alert('Profile updated', 'Your role profile has been saved.');
    } catch (error) {
      console.error('Failed to update role profile', error);
      Alert.alert('Error', 'Unable to save your role profile right now.');
    } finally {
      setSavingRoleProfile(false);
    }
  };

  const renderRoleForm = () => {
    if (user.role === 'STUDENT') {
      return (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Student profile</Text>
          <Text style={styles.sectionSubtitle}>Tell us about your campus so classes feel personal.</Text>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>School</Text>
            <TextInput
              style={styles.input}
              placeholder="Central City High"
              placeholderTextColor={colors.textSecondary}
              value={school}
              onChangeText={setSchool}
            />
          </View>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Class</Text>
            <TextInput
              style={styles.input}
              placeholder="10"
              placeholderTextColor={colors.textSecondary}
              value={classLevel}
              onChangeText={setClassLevel}
            />
          </View>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Board (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="CBSE / ICSE"
              placeholderTextColor={colors.textSecondary}
              value={board}
              onChangeText={setBoard}
            />
          </View>
          <TouchableOpacity
            style={[styles.button, savingRoleProfile && styles.buttonDisabled]}
            disabled={savingRoleProfile}
            onPress={handleSaveRoleProfile}
          >
            {savingRoleProfile ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Save student profile</Text>
            )}
          </TouchableOpacity>
        </View>
      );
    }

    if (user.role === 'TEACHER') {
      return (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Teacher profile</Text>
          <Text style={styles.sectionSubtitle}>Share your experience so admins can assign the right cohorts.</Text>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Experience</Text>
            <TextInput
              style={styles.input}
              placeholder="5 years"
              placeholderTextColor={colors.textSecondary}
              value={experience}
              onChangeText={setExperience}
            />
          </View>
          <View style={styles.inputBlock}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.multiLine]}
              placeholder="I focus on physics bootcamps..."
              placeholderTextColor={colors.textSecondary}
              value={bio}
              onChangeText={setBio}
              multiline
            />
          </View>
          <TouchableOpacity
            style={[styles.button, savingRoleProfile && styles.buttonDisabled]}
            disabled={savingRoleProfile}
            onPress={handleSaveRoleProfile}
          >
            {savingRoleProfile ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Save teacher profile</Text>
            )}
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroCard}>
        <View style={styles.avatarRing}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarFallback}>
              <Ionicons name="person" size={32} color={colors.textSecondary} />
            </View>
          )}
        </View>
        <Text style={styles.heroName}>{user.name}</Text>
        <Text style={styles.heroRole}>{user.role.toLowerCase()}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Text style={styles.sectionSubtitle}>Update your identity and avatar for the dashboard.</Text>

        <View style={styles.inputBlock}>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Avery Santos"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputBlock}>
          <Text style={styles.label}>Avatar URL</Text>
          <TextInput
            style={styles.input}
            value={avatarUrl}
            onChangeText={setAvatarUrl}
            placeholder="https://..."
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity
          style={[styles.button, savingProfile && styles.buttonDisabled]}
          disabled={savingProfile}
          onPress={handleSaveProfile}
        >
          {savingProfile ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Save account</Text>
          )}
        </TouchableOpacity>
      </View>

      {renderRoleForm()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  heroCard: {
    backgroundColor: colors.card,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.glass,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  heroName: {
    fontSize: 22,
    color: colors.text,
    fontWeight: '700',
  },
  heroRole: {
    textTransform: 'capitalize',
    color: colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glass,
    padding: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '700',
    marginBottom: 6,
  },
  sectionSubtitle: {
    color: colors.textSecondary,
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
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    color: colors.text,
  },
  multiLine: {
    height: 120,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '700',
  },
});
