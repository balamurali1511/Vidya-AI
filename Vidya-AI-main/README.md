# Vidya-AI 🎓


## Overview

**Vidya-AI** is an intelligent Learning Management System (LMS) platform that combines cutting-edge AI technology with comprehensive educational features. It empowers both students and instructors by providing an interactive learning experience enhanced with AI-driven assistance, personalized career guidance, and adaptive quiz generation.

The platform is built with modern web technologies and integrates advanced AI services to create an engaging, personalized educational environment.

---

## 🌟 Key Features

### For Students
- **AI Study Buddy**: Intelligent assistant powered by Groq API for real-time learning support and Q&A
- **Interactive Courses**: Browse, enroll, and learn from a wide range of courses
- **Video Learning**: Seamless video integration for course content
- **Quiz Generator**: AI-powered quiz generation for self-assessment and learning reinforcement
- **Career Path Guidance**: Personalized career recommendations based on interests and skills
- **Progress Tracking**: Monitor learning progress with a personal dashboard
- **Study Notes**: Take and manage notes for courses

### For Instructors
- **Course Creation**: Easily create and publish new courses
- **Lesson Management**: Organize course content into structured lessons
- **Student Management**: Track student enrollments and progress
- **Course Analytics**: View course ratings, reviews, and student feedback
- **Instructor Dashboard**: Comprehensive control panel for all course management tasks

### Platform Features
- **Role-Based Access**: Separate workflows for students and instructors
- **Authentication**: Secure login and signup with role selection
- **Q&A System**: Built-in question and answer database for community learning
- **Ratings & Reviews**: Student feedback system for courses
- **Career Paths**: Curated learning paths aligned with career goals
- **Responsive Design**: Works seamlessly on desktop and mobile devices

---

## 🏗️ Project Architecture

### Frontend
- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **State Management**: React Context API
- **Backend Integration**: Supabase

### Backend
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Serverless Functions**: Supabase Edge Functions
- **External APIs**: 
  - Groq API (AI responses)
  - Integration with AI services for quiz and content generation

### Tech Stack
```
Frontend: React 18 + TypeScript + Vite
Styling: Tailwind CSS + PostCSS
Backend: Supabase (PostgreSQL + Auth)
AI Service: Groq API
```

---

## 📁 Project Structure

```
Vidya-AI-main/
├── src/
│   ├── components/          # React components
│   │   ├── AIAssistant.tsx     # AI-powered chat assistant
│   │   ├── StudyBuddyBot.tsx   # Study buddy interface
│   │   ├── QuizGenerator.tsx   # Quiz generation component
│   │   ├── CareerPaths.tsx     # Career guidance component
│   │   ├── Navbar.tsx          # Navigation bar
│   │   ├── Hero.tsx            # Landing page hero
│   │   ├── FeaturedCourses.tsx # Course showcase
│   │   ├── Pricing.tsx         # Pricing page
│   │   └── ...                 # Other UI components
│   ├── pages/               # Page components (routes)
│   │   ├── Landing.tsx         # Home page
│   │   ├── Login.tsx           # User login
│   │   ├── Signup.tsx          # User registration
│   │   ├── RoleSelect.tsx      # Student/Instructor selection
│   │   ├── BrowseCourses.tsx   # Course catalog
│   │   ├── CourseDetail.tsx    # Single course details
│   │   ├── CourseLearning.tsx  # Course player
│   │   ├── StudentDashboard.tsx # Student home
│   │   ├── InstructorDashboard # Instructor home
│   │   ├── CreateCourse.tsx    # Create new course
│   │   ├── EditCourse.tsx      # Edit course
│   │   └── ManageLessons.tsx   # Manage course lessons
│   ├── contexts/            # React Context for state
│   │   ├── AuthContext.tsx     # Authentication state
│   │   └── StudyBuddyContext.tsx # Study buddy state
│   ├── services/            # API services
│   │   ├── groqService.ts      # Groq AI API integration
│   │   └── qaService.ts        # Q&A service
│   ├── utils/               # Utility functions
│   │   ├── aiResponseEngine.ts # AI response processing
│   │   └── videoHelper.ts      # Video handling utilities
│   ├── lib/
│   │   └── supabase.ts         # Supabase client setup
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── supabase/
│   ├── functions/           # Serverless functions
│   │   └── study-buddy-ai/  # Study buddy AI function
│   └── migrations/          # Database migrations
│       ├── create_lms_schema.sql
│       ├── add_lessons_and_progress.sql
│       ├── add_ratings_notes_deadlines.sql
│       ├── add_study_buddy.sql
│       └── create_qa_database.sql
├── Configuration Files
│   ├── vite.config.ts       # Vite configuration
│   ├── tailwind.config.js   # Tailwind CSS config
│   ├── tsconfig.json        # TypeScript config
│   ├── eslint.config.js     # ESLint config
│   └── package.json         # Dependencies
└── index.html              # HTML entry point
```

---

## 🗄️ Database Schema

The application uses PostgreSQL with the following main entities:

- **Users**: Student and instructor profiles with role information
- **Courses**: Course metadata, descriptions, and instructors
- **Lessons**: Individual lessons within courses with video content
- **Progress**: Student progress tracking per course and lesson
- **Ratings & Reviews**: Course ratings and student feedback
- **StudyBuddy**: AI interaction history and saved responses
- **Notes**: Student study notes per course
- **Q&A**: Questions, answers, and community discussions
- **Deadlines**: Course completion deadlines and reminders

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- A Supabase account
- Groq API key

### Installation

1. **Clone the repository**
   ```bash
   git clone this repository
   cd Vidya-AI-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GROQ_API_KEY=your_groq_api_key
   ```

4. **Set up Supabase**
   - Link your Supabase project
   - Run migrations to set up the database schema
   ```bash
   npx supabase db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   ```

---

## 🤖 AI Integration

### Groq API Integration
The platform uses Groq API for:
- Real-time study assistance and question answering
- AI-powered quiz generation
- Content recommendations
- Personalized learning paths

### Study Buddy AI
- Conversational AI assistant available throughout the platform
- Provides instant answers to student queries
- Learns from student interactions to improve responses
- Generates custom quizzes based on course content

---

## 👤 User Roles

### Student Role
- Browse and enroll in courses
- Track learning progress
- Interact with AI Study Buddy
- Take quizzes and tests
- View career path recommendations
- Manage study notes and deadlines

### Instructor Role
- Create and manage courses
- Organize lessons and content
- View student enrollment and progress
- Receive course ratings and feedback
- Manage course pricing and availability
- Access instructor analytics

---

## 🔐 Authentication

The platform uses Supabase Authentication with:
- Email/password authentication
- Role-based access control (RBAC)
- Protected routes via `ProtectedRoute` component
- Secure JWT token management
- Session persistence

---

## 📊 Dashboard Features

### Student Dashboard
- Enrolled courses overview
- Learning progress visualization
- Recommended courses and career paths
- Upcoming deadlines
- Recent study notes
- AI Study Buddy quick access

### Instructor Dashboard
- Course management tools
- Student enrollment statistics
- Revenue and performance metrics
- Course ratings and reviews
- Video and lesson management
- Course creation wizards

---

## 🎨 Styling & Design

- **Tailwind CSS** for utility-first CSS styling
- **Responsive Design** for mobile and desktop
- **PostCSS** for CSS transformation
- **Modern UI** with smooth animations and transitions

---

## 📦 Dependencies

Key dependencies include:
- React 18
- React Router DOM
- Supabase JS Client
- TypeScript
- Tailwind CSS
- Vite

See `package.json` for the complete list.

---

## 🛠️ Development

### Available Scripts
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run type-check # Check TypeScript
```

---

## 🚢 Deployment

The application can be deployed on:
- Vercel (recommended)
- Netlify
- GitHub Pages
- Docker containers
- Any Node.js hosting platform

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📧 Support & Contact

For issues, questions, or suggestions:
- GitHub Issues: [Create an Issue]
- Email: support@vidya-ai.com

---

## 🙏 Acknowledgments

- Built with React, TypeScript, and Vite
- Powered by Supabase and Groq AI
- Styled with Tailwind CSS
- Community feedback and contributions

---

**Happy Learning! 🎓**
