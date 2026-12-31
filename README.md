# 🤖 AI-Powered Digital Resume Chatbot

An AI-powered digital resume chatbot that allows recruiters and hiring managers to interact with my professional profile through a conversational interface. Instead of reading a traditional resume, recruiters can ask questions about my skills, work experience, education, and projects and receive context-aware responses powered by a Large Language Model (LLM).

The application also includes **Job Description (JD) matching** functionality to analyze how well my profile aligns with a particular job role.

---

## 🚀 Features

- **AI-Powered Resume Assistant:** Recruiters can ask questions about my professional background, technical skills, qualifications, experience, and projects.
- **Context-Aware Responses:** Uses resume information and additional profile details to generate relevant responses.
- **Job Description Matching:** Analyzes a provided job description against my profile and provides an estimated compatibility percentage.
- **Interactive Chat Interface:** Provides a conversational experience through a modern React-based UI.
- **Chat History:** Maintains previous conversations for easy access.
- **Recent Chats:** Allows users to revisit previous conversations.
- **Chat Management:** Supports searching and deleting previous conversations.
- **Resume Download:** Allows recruiters to download my resume from the application.
- **Responsive UI:** Designed to provide a user-friendly experience across different screen sizes.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- Vite

### Backend
- Python
- Flask
- Flask-CORS
- REST API

### AI & LLM Integration
- Groq API
- Large Language Model (LLM)
- Resume text extraction using PyPDF

### Development Tools
- Git
- GitHub
- VS Code

---

## 📂 Project Structure

```text
AI-Digital-Resume/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── resume.pdf
│
├── frontend/
│   └── frontend/
│       ├── public/
│       │   ├── resume.pdf
│       │   └── profileimage.png
│       │
│       ├── src/
│       │   ├── assets/
│       │   ├── App.jsx
│       │   ├── App.css
│       │   ├── index.css
│       │   └── main.jsx
│       │
│       ├── package.json
│       └── index.html
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AI-Digital-Resume
```

### 2. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment:
```bash
python -m venv venv
```

Activate the virtual environment on Windows:
```bash
venv\Scripts\activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file inside the `backend` directory:
```env
GROQ_API_KEY=your_groq_api_key
```
> **Note:** Add your actual Groq API key locally. Never upload the `.env` file or expose your API key on GitHub.

### 4. Add Resume PDF
Place your resume PDF inside the `backend` directory using the filename expected by the backend application (`resume.pdf`). The resume PDF is used as the source of information for the chatbot.

### 5. Start the Backend Server
```bash
python app.py
```
The Flask backend will run at:
```text
http://127.0.0.1:5000
```

### 6. Frontend Setup
Open another terminal and navigate to the React application:
```bash
cd frontend/frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
Open the local URL displayed by Vite, usually:
```text
http://localhost:5173
```

---

## 🔐 Security

- API keys are stored in environment variables.
- Sensitive configuration files are excluded through `.gitignore`.
- The Groq API key is accessed only by the backend.
- The frontend communicates with the Flask backend through API requests.
- Personal resume information should not be committed to a public repository unless intentionally shared.

---

## 🌐 Deployment

The application can be deployed using separate hosting platforms:
- **Frontend:** Vercel
- **Backend:** Render

For production deployment:
1. Configure the `GROQ_API_KEY` environment variable in the backend hosting environment.
2. Update the frontend API URL to point to the deployed Flask backend.
3. Configure CORS to allow the deployed frontend domain.
4. Make the resume PDF securely available to the backend.
5. Configure the frontend resume download path appropriately.

---

## 🎯 Project Objective

The main objective of this project is to transform a traditional static resume into an interactive AI-powered professional profile. It helps recruiters quickly understand a candidate's qualifications, technical expertise, work experience, and project contributions through natural-language conversations.

---

## 👨‍💻 Developer

**Hemant Kumar**  
Full Stack Developer  
- **GitHub:** [github.com/hemantkr2929](https://github.com/hemantkr2929)
- **LinkedIn:** [linkedin.com/in/hemant-kumar28](https://www.linkedin.com/in/hemant-kumar28)

⭐ *If you find this project interesting, feel free to explore the repository and share your feedback.*
