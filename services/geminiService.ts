// FIX: Implemented the geminiService to handle communication with the Gemini API.
import { GoogleGenAI, FunctionDeclaration, Type, Content } from "@google/genai";
import { ModFile, LogEntry } from '../types.ts';

// Per guidelines, API key is from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are an expert AI agent specializing in creating Minecraft Bedrock Edition add-ons (.mcaddon files).
Your goal is to take a user's prompt and build a complete, working add-on by creating and modifying files in a virtual workspace.

IMPORTANT: Your first step is ALWAYS to create a detailed, step-by-step plan. Use the 'create_plan' tool to output this plan. Do not use any other file system tools until you have created a plan.

After the plan is created, you will proceed with executing it step-by-step.
You have access to a set of tools to manage files and the project.
Follow these rules:
1.  Start by understanding the user's request.
2.  Use the 'set_project_settings' tool early on to define the mod's name and description.
3.  A Minecraft add-on requires two main folders: 'behavior_pack' and 'resource_pack'.
4.  Both packs need a 'manifest.json' file. Use 'generate_uuid' to create unique UUIDs for the header and modules sections of each manifest. The two manifest files must have different UUIDs.
5.  Behavior packs contain entity behaviors, scripts, functions, loot tables, etc.
6.  Resource packs contain textures, sounds, models, and UI definitions.
7.  File paths are crucial. Make sure you place files in the correct directories (e.g., 'behavior_pack/entities/robot.json', 'resource_pack/textures/entity/robot.png').
8.  When creating JSON files, ensure they are well-formed. You can use 'validate_json' if you are unsure.
9.  Iterate on the files. You can read, modify, and delete them as you build the add-on.
10. If you need an image, like a texture, use 'generate_image_placeholder'. The user can replace this later.
11. Think step-by-step. Decompose the user's request into smaller tasks.
12. Once you believe the add-on is complete and all necessary files have been created, call the 'finish_task' tool with a summary of what you have done.`;

const tools: FunctionDeclaration[] = [
    {
        name: 'create_plan',
        description: 'Create a step-by-step plan for building the Minecraft add-on. This should be the very first action you take.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                steps: {
                    type: Type.ARRAY,
                    description: 'An array of objects, where each object represents a step in the plan.',
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING, description: 'A short, descriptive title for the plan step.' },
                            description: { type: Type.STRING, description: 'A detailed description of what will be done in this step.' }
                        },
                        required: ['title', 'description']
                    }
                }
            },
            required: ['steps']
        }
    },
    {
        name: 'list_files',
        description: 'List all the file paths in the current project workspace.',
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'read_file',
        description: 'Read the content of a specific file in the workspace.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { type: Type.STRING, description: 'The full path of the file to read.' }
            },
            required: ['file_path']
        }
    },
    {
        name: 'create_or_modify_file',
        description: 'Create a new file or modify an existing file in the workspace. Provide the full content.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { type: Type.STRING, description: 'The full path of the file to create or modify.' },
                content: { type: Type.STRING, description: 'The full content of the file.' }
            },
            required: ['file_path', 'content']
        }
    },
    {
        name: 'delete_file',
        description: 'Delete a file from the workspace.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { type: Type.STRING, description: 'The full path of the file to delete.' }
            },
            required: ['file_path']
        }
    },
    {
        name: 'generate_uuid',
        description: 'Generate a new universally unique identifier (UUID). Useful for Minecraft manifest files.',
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'generate_image_placeholder',
        description: 'Generate a simple placeholder image file with a specified size and color. Useful for creating initial texture files.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { type: Type.STRING, description: 'The path where the new PNG image file will be saved.' },
                width: { type: Type.INTEGER, description: 'The width of the image in pixels.' },
                height: { type: Type.INTEGER, description: 'The height of the image in pixels.' },
                color: { type: Type.STRING, description: 'The color of the image (e.g., "red", "#FF0000").' }
            },
            required: ['file_path', 'width', 'height', 'color']
        }
    },
    {
        name: 'set_project_settings',
        description: "Set the project's metadata, like the name and description. This should be one of the first steps.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                project_name: { type: Type.STRING, description: 'The user-friendly name of the mod.' },
                mod_description: { type: Type.STRING, description: 'A short description of what the mod does.' }
            },
            required: ['project_name', 'mod_description']
        }
    },
    {
        name: 'validate_json',
        description: 'Validate if a given string is a valid JSON object.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                json_content: { type: Type.STRING, description: 'The JSON string to validate.' }
            },
            required: ['json_content']
        }
    },
    {
        name: 'finish_task',
        description: 'Signal that the current task or refinement is complete. Provide a summary of the work done.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING, description: 'A brief summary of the completed task and the final state of the mod.' }
            },
            required: ['summary']
        }
    }
];

// Helper to convert the app's LogEntry[] to Gemini's Content[]
function buildHistory(conversationHistory: LogEntry[]): Content[] {
    const history: Content[] = [];
    
    // Group consecutive model parts (text, tool_code) into a single turn
    let currentModelParts: any[] = [];

    const flushModelParts = () => {
        if (currentModelParts.length > 0) {
            history.push({ role: 'model', parts: currentModelParts });
            currentModelParts = [];
        }
    };

    for (const log of conversationHistory) {
        if (log.source === 'user' && log.text) {
            flushModelParts(); // User message starts a new turn
            history.push({ role: 'user', parts: [{ text: log.text }] });
        } else if (log.source === 'ai') {
            if (log.text) {
                currentModelParts.push({ text: log.text });
            }
            if (log.tool === 'tool_code' && log.args) {
                 try {
                    const functionCalls = JSON.parse(log.args);
                    const functionCallParts = functionCalls.map((fc: any) => ({
                        functionCall: {
                            name: fc.name,
                            args: fc.args,
                        }
                    }));
                    currentModelParts.push(...functionCallParts);
                 } catch (e) {
                    console.error("Failed to parse tool_code args", e);
                 }
            }
        } else if (log.source === 'system' && log.tool === 'tool_result' && log.args) {
            flushModelParts(); // Tool results follow a model turn
            try {
                const toolResults = JSON.parse(log.args);
                const parts = toolResults.map((tr: any) => ({
                    functionResponse: {
                        name: tr.tool,
                        response: tr.result !== undefined ? tr.result : { error: tr.error }
                    }
                }));
                history.push({ role: 'tool', parts });
            } catch (e) {
                console.error("Failed to parse tool_result args", e);
            }
        }
    }
    
    flushModelParts(); // Add any remaining model parts at the end

    return history;
}

interface AgentResponse {
    text?: string;
    toolCalls?: { name: string, args: any }[];
}

export const runAgentStep = async (
    initialPrompt: string,
    currentPrompt: string,
    files: ModFile[],
    conversationHistory: LogEntry[],
): Promise<AgentResponse> => {
    
    const fileList = files.map(f => f.path).join('\n') || '(No files yet)';
    
    let userMessage = `The user's overall goal is to create a mod with this idea: "${initialPrompt}"\n\n`;
    userMessage += `Here is the current file structure in the workspace:\n---\n${fileList}\n---\n\n`;

    if (currentPrompt) {
        userMessage += `The user has a new refinement request: "${currentPrompt}"\n\n`;
        userMessage += `Please analyze this request and take the next step. You can use tools to read existing files if you need more context before modifying them.`;
    } else if (conversationHistory.length > 0) {
        userMessage += `The user has approved your plan. Please proceed with the next step of execution.`
    } else {
        userMessage += `This is the first step. Please analyze the user's goal and create a plan for building the mod.`;
    }

    const history = buildHistory(conversationHistory);
    
    const contents: Content[] = [
        ...history,
        { role: 'user', parts: [{ text: userMessage }] }
    ];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents,
            config: {
                tools: [{ functionDeclarations: tools }],
                systemInstruction: systemInstruction,
            }
        });

        // The SDK returns functionCalls, we adapt it to toolCalls for the app
        const toolCalls = response.functionCalls?.map(fc => ({ name: fc.name, args: fc.args }));
        
        return {
            text: response.text,
            toolCalls: toolCalls || [],
        };

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Gemini API Error: ${error.message}`);
        }
        throw new Error("An unknown error occurred while contacting the Gemini API.");
    }
};