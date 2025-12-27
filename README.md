# 🚀 AI Website Builder

A powerful AI-powered website builder that creates complete frontend websites using natural language. Simply describe what you want, and the AI will generate HTML, CSS, and JavaScript files for you.

![AI Website Builder](https://img.shields.io/badge/AI-Powered-blueviolet)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- 🤖 **AI-Powered Generation** - Uses Google Gemini AI to understand your requirements
- 💬 **Chat Interface** - Natural language input for describing websites
- 📟 **Live Terminal** - See commands being executed in real-time
- 📱 **Live Preview** - Preview generated websites instantly
- 🎨 **Modern UI** - Beautiful dark/light theme interface
- ⚡ **Quick Templates** - One-click templates for common projects
- 📁 **Project Management** - All projects saved in organized folders

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Frontend:** HTML, CSS, JavaScript
- **AI:** Google Gemini 2.5 Flash
- **Styling:** Modern CSS with CSS Variables

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd cursor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   GOOGLE_API_KEY=your_google_api_key_here
   ```
   
   Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

4. **Start the server**
   ```bash
   node server.js
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

## 🎯 Usage

### Using the Chat Interface

1. Open `http://localhost:3000` in your browser
2. Type your request in the chat input, for example:
   - "Create a modern calculator with dark theme"
   - "Build a todo app with local storage"
   - "Make a portfolio website with animations"
3. Watch the AI execute commands in the terminal panel
4. Preview your website in the preview panel
5. Find your project files in the `projects/` folder

### Quick Templates

Click any template button in the sidebar:
- 🧮 **Calculator** - Basic calculator app
- ✅ **Todo App** - Task management app
- 👤 **Portfolio** - Personal portfolio site
- 🏠 **Landing Page** - Marketing landing page
- 🌤️ **Weather App** - Weather display app
- 📝 **Blog** - Blog template

## 📁 Project Structure

```
cursor/
├── .env                 # Environment variables (API key)
├── server.js            # Express backend server
├── package.json         # Dependencies
├── ui/                  # Frontend UI
│   ├── index.html       # Main HTML
│   ├── ui-style.css     # Styling
│   └── ui-script.js     # Frontend logic
├── projects/            # Generated websites
└── README.md            # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Google AI Studio API key | Yes |
| `PORT` | Server port (default: 3000) | No |

### Customizing the AI

Edit the system instruction in `server.js` to customize:
- Design standards
- Color schemes
- Code patterns
- File structure

## 🚨 Troubleshooting

### "API key was reported as leaked"
- Your API key was exposed publicly
- Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
- Delete the old key and create a new one
- Update `.env` with the new key

### "Connection error"
- Make sure the server is running (`node server.js`)
- Check if port 3000 is available
- Try a different port: `PORT=3001 node server.js`

### Commands failing
- Check terminal output for specific errors
- Ensure you have write permissions in the `projects/` folder
- Try simpler requests first

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Google Gemini AI](https://ai.google.dev/) for the powerful AI model
- [Express.js](https://expressjs.com/) for the backend framework

---

Made with ❤️ by AI Website Builder
