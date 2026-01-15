import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { ActivityIndicator, View, StatusBar } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MyCoursesScreen } from '../screens/MyCoursesScreen';
import { CourseDetailScreen } from '../screens/CourseDetailScreen';
import { CourseStudyScreen } from '../screens/CourseStudyScreen';
import { CreateCourseScreen } from '../screens/CreateCourseScreen';
import { ManageCoursesScreen } from '../screens/ManageCoursesScreen';
import { TeacherCoursesScreen } from '../screens/TeacherCoursesScreen';
import { TeacherSubjectsScreen } from '../screens/TeacherSubjectsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AssignCourseScreen } from '../screens/AssignCourseScreen';
import { UploadLectureScreen } from '../screens/UploadLectureScreen';
import { CreateQuizScreen } from '../screens/CreateQuizScreen';
import { QuizPracticeScreen } from '../screens/QuizPracticeScreen';
import { EditCourseScreen } from '../screens/EditCourseScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

const tabIcon = (name: keyof typeof Ionicons.glyphMap, focused: boolean) => (
  <Ionicons name={name} size={22} color={focused ? colors.secondary : colors.textSecondary} />
);

const MainTabs = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.glass,
          borderTopWidth: 0,
          marginHorizontal: 16,
          marginBottom: 24,
          borderRadius: 24,
          position: 'absolute',
          paddingBottom: 12,
          paddingTop: 12,
          height: 72,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => tabIcon('planet-outline', focused),
        }}
      />
      <Tab.Screen
        name="MyCourses"
        component={MyCoursesScreen}
        options={{
          tabBarIcon: ({ focused }) => tabIcon('play-circle-outline', focused),
        }}
      />
      {user?.role === 'TEACHER' && (
        <Tab.Screen
          name="TeacherSubjects"
          component={TeacherSubjectsScreen}
          options={{
            tabBarIcon: ({ focused }) => tabIcon('easel-outline', focused),
          }}
        />
      )}
      {user?.role === 'TEACHER' && (
        <Tab.Screen
          name="AssignedCourses"
          component={TeacherCoursesScreen}
          options={{
            tabBarIcon: ({ focused }) => tabIcon('reader-outline', focused),
          }}
        />
      )}
      {user?.role === 'ADMIN' && (
        <Tab.Screen
          name="Manage"
          component={ManageCoursesScreen}
          options={{
            tabBarIcon: ({ focused }) => tabIcon('albums-outline', focused),
          }}
        />
      )}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => tabIcon('person-circle-outline', focused),
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { user, isLoading, loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.background,
        }}
      >
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar barStyle="light-content" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
            <Stack.Screen name="CourseStudy" component={CourseStudyScreen} />
            <Stack.Screen name="QuizPractice" component={QuizPracticeScreen} />
            <Stack.Screen name="CreateCourse" component={CreateCourseScreen} />
            <Stack.Screen name="AssignCourse" component={AssignCourseScreen} />
            <Stack.Screen name="UploadLecture" component={UploadLectureScreen} />
            <Stack.Screen name="CreateQuiz" component={CreateQuizScreen} />
            <Stack.Screen name="EditCourse" component={EditCourseScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
