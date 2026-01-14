# LMS Mobile App - Feature Overview

## ✨ Completed Features

### 🎨 UI/UX Design
- Modern dark theme with purple/indigo color palette
- Clean, minimalistic card-based design
- Smooth navigation with React Navigation
- Responsive layout for all screen sizes
- Tab-based bottom navigation for easy access

### 🔐 Authentication System
- **Login Screen**: Email & password authentication
- **Register Screen**: Full registration with name, email, password, and role selection
  - Role options: STUDENT, TEACHER, ADMIN
  - Form validation with error handling
  - Success confirmation with auto-redirect
- **Token-based authentication** with JWT
- **Persistent login** using AsyncStorage
- Automatic token refresh on app restart

### 👨‍🎓 Student Features
1. **Browse Courses** (Home Screen)
   - View all published courses
   - See course image, title, description, and price
   - Filter by published status
   - Pull-to-refresh functionality

2. **Course Details**
   - Full course information display
   - Course image, title, description
   - Price display with currency (₹)
   - Published status badge
   - "What you'll learn" section
   - **Enroll button** with loading state
   - Enrollment validation (prevent duplicate enrollments)

3. **My Courses Tab**
   - View all enrolled courses
   - Quick access to course details
   - Enrollment count display
   - Pull-to-refresh

### 👨‍💼 Admin Features
1. **Course Management**
   - View all courses (including unpublished)
   - **Create Course**: Floating action button (+) on home screen
   - Edit course option from course details
   - Real-time course updates

2. **Create Course Form**
   - Title field (required)
   - Description textarea (required)
   - Image URL field (optional, defaults to placeholder)
   - Price input (required, numeric)
   - Form validation with error alerts
   - Success confirmation with navigation back

### 🔧 Technical Implementation

#### State Management
- **Zustand** for global state management
- Auth store with:
  - User data
  - Token management
  - Login/logout functions
  - Automatic user loading on app start

#### API Integration
- Axios for HTTP requests
- Base URL configured for Android emulator (`http://10.0.2.2:3000/api/v1`)
- Endpoints implemented:
  - `POST /login` - User authentication
  - `POST /register` - User registration
  - `GET /me` - Get current user
  - `GET /courses` - Get all published courses
  - `GET /courses/:id` - Get course details
  - `POST /admin/course` - Create course (Admin only)
  - `POST /enrollments` - Enroll in course
  - `GET /enrollments/my` - Get user's enrollments

#### Navigation Structure
```
AppNavigator
├── AuthStack (Unauthenticated)
│   ├── Login Screen
│   └── Register Screen
└── MainStack (Authenticated)
    ├── MainTabs
    │   ├── Courses Tab (HomeScreen)
    │   └── My Courses Tab (MyCoursesScreen) [Student only]
    ├── CourseDetailScreen
    └── CreateCourseScreen [Admin only]
```

#### Components
- **CourseCard**: Reusable card component for course display
  - Course image with fallback
  - Title, description (truncated)
  - Price tag
  - Published badge
  - Touch feedback with activeOpacity

### 🎯 Backend Enhancements
- Added enrollment routes (`/api/v1/enrollments`)
- Updated course routes to include `:id` parameter
- Fixed register schema to accept `name` instead of `username`
- Enrollment validation (check if course exists, is published, and user not already enrolled)
- PaymentStatus enum integration for enrollments

### 📱 App Status
✅ **Running on Android Emulator**
- Expo development server active
- Metro bundler running
- QR code available for testing on physical devices
- Web version available at `localhost:8081`

## 🔜 Future Enhancements (Not Implemented)
- Quiz creation and management (Teacher)
- Quiz taking interface (Student)
- Video lecture player
- Progress tracking
- Certificates
- Search and filter functionality
- Payment integration
- Push notifications
- Offline mode

## 🎨 Color Palette
- Primary: `#6366f1` (Indigo)
- Secondary: `#8b5cf6` (Purple)
- Accent: `#ec4899` (Pink)
- Background: `#0f172a` (Dark slate)
- Surface: `#1e293b` (Slate)
- Card: `#334155` (Light slate)
- Success: `#10b981` (Green)
- Error: `#ef4444` (Red)

## 🚀 How to Run
1. Backend: `cd apps/api && pnpm dev`
2. Frontend: `cd apps/app && npx expo start`
3. Press 'a' to open Android emulator
4. Scan QR code with Expo Go for physical device testing
