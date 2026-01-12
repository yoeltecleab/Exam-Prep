# 🎓 ExamPrep - Advanced Exam Preparation Web App

A feature-rich, modern exam preparation application built with React, Vite, and Tailwind CSS. Study smarter with
multiple quiz modes, detailed analytics, and seamless progress tracking across devices.

![React](https://img.shields.io/badge/React-19.2-blue)
![Vite](https://img.shields.io/badge/Vite-7.2-purple)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

### 📱 Progressive Web App (PWA)

- **Install as App**: Add to home screen on iOS, Android, and Desktop
- **Offline Support**: Study without internet connection
- **Fast Loading**: Instant load times with service worker caching
- **Auto-Updates**: Automatically updates with new features

### 🎯 Multiple Quiz Modes

- **Practice Mode**: Learn at your own pace with hints and unlimited time
- **Timed Exam**: Challenge yourself with 30-second time limits per question
- **Random Quiz**: Randomized questions for varied practice sessions
- **Challenge Mode**: Test mastery with hard questions only (no hints!)

### 📊 Advanced Analytics

- Real-time performance tracking
- Category-based performance breakdown
- Difficulty level analysis (Easy, Medium, Hard)
- Accuracy percentage calculations
- Progress visualization

### 🔐 Dual Storage System

- **Local Storage**: Automatic progress saving in browser (works offline)
- **Cloud Sync**: Optional Supabase integration for cross-device access
- **Smart Merging**: Seamlessly combines local and cloud progress

### 🎨 Modern UI/UX

- Beautiful glassmorphic design
- Smooth animations and transitions
- Fully responsive (mobile, tablet, desktop)
- Dark theme optimized
- Accessible and intuitive interface

### 📚 Learning Tools

- Hints system for guided learning
- Instant feedback on answers
- Comprehensive answer review mode
- Question categorization
- Difficulty tagging

### 🔒 Security & Authentication

- Magic link email authentication (passwordless)
- Row-level security with Supabase
- Secure API key management
- Privacy-first approach

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- (Optional) Supabase account for cloud sync

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/exam-prep-app.git
cd exam-prep-app

# Install dependencies
npm install

# Run development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Optional: Setup Supabase for Cloud Sync

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Add your Supabase credentials to `.env`:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
5. Run the SQL script from `DEPLOYMENT.md` to create the necessary tables

## 📁 Project Structure

```
exam-prep-app/
├── src/
│   ├── components/
│   │   ├── Auth.jsx              # Authentication UI
│   │   ├── QuestionCard.jsx      # Question display component
│   │   ├── Statistics.jsx        # Analytics dashboard
│   │   ├── QuizModeSelector.jsx  # Mode selection screen
│   │   ├── Timer.jsx             # Countdown timer
│   │   └── ReviewMode.jsx        # Answer review interface
│   ├── hooks/
│   │   └── useQuiz.js            # Main quiz logic hook
│   ├── lib/
│   │   └── supabase.js           # Supabase client setup
│   ├── data/
│   │   └── questions.json        # Question database
│   ├── App.jsx                   # Main app component
│   └── main.jsx                  # Entry point
├── public/                       # Static assets
├── DEPLOYMENT.md                 # Deployment guide
├── vercel.json                   # Vercel configuration
└── package.json
```

## 🎮 Usage

### 1. Choose Your Quiz Mode

Select from four different modes based on your learning goals:

- Practice for learning
- Timed for exam simulation
- Random for variety
- Challenge for mastery testing

### 2. Answer Questions

- Read each question carefully
- Use hints when needed (except in Challenge mode)
- Get instant feedback on your answers
- Track your score in real-time

### 3. Review Performance

- View detailed statistics after completion
- Review correct and incorrect answers
- Analyze performance by category and difficulty
- Track improvement over time

### 4. Sync Progress (Optional)

- Sign in with email (magic link)
- Progress automatically syncs across devices
- Continue where you left off on any device

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Adding New Questions

Edit `src/data/questions.json`:

```json
{
    "id": 16,
    "question": "Your question here?",
    "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
    ],
    "correct_option_index": 0,
    "hint": "Optional hint text",
    "category": "Category Name",
    "difficulty": "easy|medium|hard"
}
```

### Customizing Themes

Colors are defined in `tailwind.config.js`:

```javascript

colors = {
    primary: '#6366f1',      // Change primary color
    secondary: '#ec4899'     // Change secondary color
    // ... more colors
}


```

## 🚀 Deployment

### Quick Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/exam-prep-app)

Or manually:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Other Platforms

- **Netlify**: Connect GitHub repo, build command: `npm run build`, publish dir: `dist`
- **GitHub Pages**: See `DEPLOYMENT.md` for instructions
- **Custom Server**: Run `npm run build` and serve the `dist` folder

## 🔧 Environment Variables

| Variable                 | Description                 | Required |
|--------------------------|-----------------------------|----------|
| `VITE_SUPABASE_URL`      | Your Supabase project URL   | No*      |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | No*      |

*Required only if you want cloud sync functionality. App works without these in local-only mode.

## 📊 Tech Stack

- **Frontend Framework**: React 19.2
- **Build Tool**: Vite 7.2
- **Styling**: Tailwind CSS 3.4
- **Backend (Optional)**: Supabase
- **Icons**: Lucide React
- **Deployment**: Vercel (recommended)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Vite for the blazing fast build tool
- Tailwind CSS for the utility-first styling
- Supabase for the backend infrastructure
- Lucide for the beautiful icons

## 📧 Contact

Your Name - [@yourtwitter](https://twitter.com/yourtwitter)

Project Link: [https://github.com/yourusername/exam-prep-app](https://github.com/yourusername/exam-prep-app)

---

Made with ❤️ and React

     -- Users can only access their own data
     create policy "Users can view own progress"
       on user_progress for select
       using (auth.uid() = user_id);
     
     create policy "Users can insert own progress"
       on user_progress for insert
       with check (auth.uid() = user_id);
     
     create policy "Users can update own progress"
       on user_progress for update
       using (auth.uid() = user_id);
     ```

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

### Linting

Run ESLint:

```bash
npm run lint
```

## Project Structure

```
exam-prep-app/
├── src/
│   ├── components/
│   │   ├── Auth.jsx           # Authentication component
│   │   └── QuestionCard.jsx   # Quiz question card component
│   ├── hooks/
│   │   └── useQuiz.js         # Custom hook for quiz logic
│   ├── lib/
│   │   └── supabase.js        # Supabase client configuration
│   ├── data/
│   │   └── questions.json     # Quiz questions data
│   ├── App.jsx                # Main application component
│   ├── main.jsx               # Application entry point
│   └── index.css              # Global styles
├── public/
├── .env.example               # Environment variables template
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## How It Works

### Local Mode (Default)

- The app works without any backend setup
- Progress is saved to browser localStorage
- Perfect for single-device usage

### Cloud Mode (Optional)

- Enable by configuring Supabase credentials
- User authentication via magic link (email)
- Progress syncs across devices
- Automatic merge of local and remote data

## Adding Questions

Edit `src/data/questions.json` to add or modify quiz questions. Each question should follow this format:

```json
{
    "id": 1,
    "question": "Your question text?",
    "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
    ],
    "correct_option_index": 0,
    "hint": "Helpful hint for the user"
}
```

## Technologies Used

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Supabase** - Backend as a Service (optional)
- **Lucide React** - Icon library
- **ESLint** - Code linting

## License

MIT

