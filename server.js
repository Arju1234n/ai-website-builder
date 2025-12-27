import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Type } from "@google/genai";
import { exec } from "child_process";
import util from "util";
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const execute = util.promisify(exec);
const platform = os.platform();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'ui')));

// Configure the AI client
const ai = new GoogleGenAI({});

// Store for active sessions
const sessions = new Map();

// Tool: Execute Command
async function executeCommand({ command }) {
    try {
        const { stdout, stderr } = await execute(command, {
            cwd: path.join(__dirname, 'projects')
        });

        if (stderr && !stderr.includes('warning')) {
            return `Error: ${stderr}`;
        }

        return `Success: ${stdout || 'Command executed successfully'}`;
    } catch (err) {
        return `Error: ${err.message}`;
    }
}

// Command executor tool definition
const commandExecuter = {
    name: "executeCommand",
    description: "Execute shell/terminal commands to create, read, write, update, delete folders and files",
    parameters: {
        type: Type.OBJECT,
        properties: {
            command: {
                type: Type.STRING,
                description: "The terminal/shell command to execute"
            }
        },
        required: ['command']
    }
};

// System instruction for AI
const getSystemInstruction = () => `You are an Expert Frontend Website Builder AI Agent that creates beautiful, modern, and responsive websites using terminal/shell commands.

## ENVIRONMENT
- Operating System: ${platform}
- Working Directory: projects/
- You execute commands ONE AT A TIME through the executeCommand tool
- Wait for each command's result before proceeding

## YOUR CAPABILITIES
1. Create complete frontend websites (HTML, CSS, JavaScript)
2. Build responsive, mobile-friendly designs
3. Implement modern UI/UX with animations and effects
4. Handle errors and fix issues automatically

## COMMAND GUIDELINES FOR ${platform.toUpperCase()}
${platform === 'darwin' || platform === 'linux' ? `
### File Creation
- Create folder: mkdir -p project_name
- Create file: touch project_name/filename.ext

### Writing Multi-line Content (ALWAYS use heredoc):
cat > project_name/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Title</title>
</head>
<body>
    <!-- content -->
</body>
</html>
EOF
` : `
### File Creation (Windows)
- Create folder: mkdir project_name
- Create file: type nul > project_name\\filename.ext
`}

## WORKFLOW - Follow this EXACT order:
1. **CREATE PROJECT FOLDER** - mkdir -p [project_name]
2. **CREATE HTML FILE** - touch [project_name]/index.html
3. **CREATE CSS FILE** - touch [project_name]/style.css  
4. **CREATE JS FILE** - touch [project_name]/script.js
5. **WRITE HTML** - Use heredoc (cat > file << 'EOF' ... EOF)
6. **WRITE CSS** - Use heredoc with complete modern styling
7. **WRITE JAVASCRIPT** - Use heredoc with clean, functional code

## DESIGN STANDARDS
- Use modern CSS (Flexbox, Grid, CSS Variables)
- Include responsive breakpoints (@media queries)
- Add smooth transitions and hover effects
- Use a cohesive color palette
- Include proper meta tags and semantic HTML
- Make it visually appealing with gradients, shadows, animations

## IMPORTANT RULES
- Execute ONE command at a time
- Use proper escaping for special characters
- Always use 'EOF' delimiter for heredocs
- Create complete, working code - not placeholder text
- If a command fails, analyze the error and fix it
`;

// API: Generate website
app.post('/api/generate', async (req, res) => {
    const { message, sessionId } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    // Create projects directory if it doesn't exist
    try {
        await execute(`mkdir -p ${path.join(__dirname, 'projects')}`);
    } catch (e) { }

    // Get or create session history
    let history = sessions.get(sessionId) || [];

    // Add user message to history
    history.push({
        role: 'user',
        parts: [{ text: message }]
    });

    const commands = [];
    let finalResponse = '';
    let iterations = 0;
    const maxIterations = 20;

    try {
        while (iterations < maxIterations) {
            iterations++;

            const result = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: history,
                config: {
                    systemInstruction: getSystemInstruction(),
                    tools: [{
                        functionDeclarations: [commandExecuter]
                    }]
                },
            });

            if (result.functionCalls && result.functionCalls.length > 0) {
                const functionCall = result.functionCalls[0];
                const { args } = functionCall;

                // Execute the command
                const toolResponse = await executeCommand(args);
                
                commands.push({
                    command: args.command,
                    result: toolResponse
                });

                // Add to history
                history.push({
                    role: "model",
                    parts: [{ functionCall: functionCall }]
                });

                history.push({
                    role: "user",
                    parts: [{
                        functionResponse: {
                            name: functionCall.name,
                            response: { result: toolResponse }
                        }
                    }]
                });
            } else {
                // No more function calls, get final text
                finalResponse = result.text || 'Website created successfully!';
                history.push({
                    role: "model",
                    parts: [{ text: finalResponse }]
                });
                break;
            }
        }

        // Save session
        sessions.set(sessionId || Date.now().toString(), history);

        res.json({
            success: true,
            commands,
            response: finalResponse,
            projectPath: '/projects'
        });

    } catch (error) {
        console.error('Error:', error);
        res.json({
            success: false,
            error: error.message,
            commands
        });
    }
});

// API: List projects
app.get('/api/projects', async (req, res) => {
    try {
        const projectsDir = path.join(__dirname, 'projects');
        const { stdout } = await execute(`ls -la "${projectsDir}" 2>/dev/null || echo ""`);
        res.json({ projects: stdout.split('\n').filter(Boolean) });
    } catch (error) {
        res.json({ projects: [] });
    }
});

// Serve project files
app.use('/projects', express.static(path.join(__dirname, 'projects')));

// Serve UI
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'ui', 'index.html'));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🚀 AI Website Builder Server Running!                  ║
║                                                          ║
║   Open in browser: http://localhost:${PORT}                 ║
║                                                          ║
║   Projects will be saved in: ./projects/                 ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
    `);
});
