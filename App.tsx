import React, { useState, useRef, useCallback, useEffect } from 'react';

// Import components
import { Header } from './components/Header.tsx';
import { ControlPanel } from './components/ControlPanel.tsx';
import { RightPanel } from './components/RightPanel.tsx';

// Import types
import { AgentState, ModFile, LogEntry, ProjectSettings, Plan, PlanStep } from './types.ts';

// Import services and utils
import { runAgentStep } from './services/geminiService.ts';
import { createMcaddonFile } from './utils/zipUtils.ts';
import { generateImagePlaceholder } from './utils/imageGenerator.ts';

// Main App component
function App() {
  // State management
  const [initialPrompt, setInitialPrompt] = useState('');
  const [refinementPrompt, setRefinementPrompt] = useState('');
  const [files, setFiles] = useState<ModFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<ModFile | null>(null);
  const [agentState, setAgentState] = useState<AgentState>('idle');
  const [progressLog, setProgressLog] = useState<LogEntry[]>([]);
  const [projectSettings, setProjectSettings] = useState<ProjectSettings | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);

  // Refs for state that shouldn't trigger re-renders on every change
  const conversationHistory = useRef<LogEntry[]>([]);
  const agentIsRunning = useRef(false);

  // Helper to add to progress log
  const addLog = useCallback((log: LogEntry) => {
    setProgressLog(prev => [...prev, log]);
  }, []);

  const tools: { [key: string]: (args: any) => Promise<any> } = {
    create_plan: async (args: { steps: PlanStep[] }) => {
        const newPlan = args.steps;
        setPlan(newPlan);
        addLog({ plan: newPlan, source: 'ai' });
        setAgentState('waiting_for_approval');
        agentIsRunning.current = false; // Stop the agent to wait for approval
        return { success: true, message: "Plan created. Awaiting user approval." };
    },
    list_files: async () => {
        if (files.length === 0) {
            return { files: "No files in the workspace yet." };
        }
        return { files: files.map(f => f.path) };
    },
    read_file: async (args: { file_path: string }) => {
        const file = files.find(f => f.path === args.file_path);
        if (!file) {
            return { error: `File not found: ${args.file_path}` };
        }
        if (file.isBinary) {
            return { error: 'Cannot read binary file content.' };
        }
        return { content: file.content };
    },
    create_or_modify_file: async (args: { file_path: string; content: string }) => {
        const newFile: ModFile = { path: args.file_path, content: args.content, isBinary: false };
        setFiles(prevFiles => {
            const existingIndex = prevFiles.findIndex(f => f.path === args.file_path);
            if (existingIndex !== -1) {
                const updatedFiles = [...prevFiles];
                updatedFiles[existingIndex] = newFile;
                return updatedFiles;
            } else {
                return [...prevFiles, newFile];
            }
        });
        // Reselect file if it was open to show new content
        if (selectedFile?.path === args.file_path) {
            setSelectedFile(newFile);
        }
        return { success: true, path: args.file_path };
    },
    delete_file: async (args: { file_path: string }) => {
         setFiles(prevFiles => prevFiles.filter(f => f.path !== args.file_path));
         if (selectedFile?.path === args.file_path) {
             setSelectedFile(null);
         }
         return { success: true, path: args.file_path };
    },
    generate_uuid: async () => {
        return { uuid: crypto.randomUUID() };
    },
    generate_image_placeholder: async (args: { file_path: string; width: number; height: number; color: string }) => {
        try {
            const base64Content = await generateImagePlaceholder(args.width, args.height, args.color);
            const newImageFile: ModFile = {
                path: args.file_path,
                content: base64Content,
                isBinary: true
            };
            setFiles(prevFiles => {
                const existingIndex = prevFiles.findIndex(f => f.path === args.file_path);
                if (existingIndex !== -1) {
                    const updatedFiles = [...prevFiles];
                    updatedFiles[existingIndex] = newImageFile;
                    return updatedFiles;
                } else {
                    return [...prevFiles, newImageFile];
                }
            });
            return { success: true, path: args.file_path };
        } catch (e) {
            const error = e as Error;
            return { error: `Failed to generate image: ${error.message}` };
        }
    },
    set_project_settings: async (args: { project_name: string, mod_description: string }) => {
        const newSettings = { projectName: args.project_name, modDescription: args.mod_description };
        setProjectSettings(newSettings);
        return { success: true, settings: newSettings };
    },
    validate_json: async (args: { json_content: string }) => {
        try {
            JSON.parse(args.json_content);
            return { valid: true };
        } catch (e) {
            const error = e as Error;
            return { valid: false, error: error.message };
        }
    },
    finish_task: async (args: { summary: string }) => {
        addLog({ text: `Task finished: ${args.summary}`, source: 'ai' });
        setAgentState('done');
        agentIsRunning.current = false;
        return { success: true };
    }
  };

  const executeAgentStep = useCallback(async (currentPrompt: string = '') => {
    if (!agentIsRunning.current) return;

    setAgentState('working');

    try {
      addLog({ text: 'Agent is thinking...', source: 'system' });
      
      const response = await runAgentStep(initialPrompt, currentPrompt, files, conversationHistory.current);
      
      if (response.text) {
        addLog({ text: response.text, source: 'ai' });
        conversationHistory.current.push({ text: response.text, source: 'ai' });
      }

      const toolCalls = response.toolCalls || [];
      if (toolCalls.length > 0) {
        conversationHistory.current.push({ tool: 'tool_code', args: JSON.stringify(toolCalls, null, 2), source: 'ai' });
        
        const toolResults = [];
        for (const call of toolCalls) {
          addLog({ tool: call.name, args: JSON.stringify(call.args, null, 2), source: 'ai' });
          const toolImplementation = tools[call.name];

          if (toolImplementation) {
              const result = await toolImplementation(call.args);
              toolResults.push({ tool: call.name, result });
          } else {
            const errorMsg = `Tool not found: ${call.name}`;
            addLog({ text: errorMsg, isError: true, source: 'system' });
            toolResults.push({ tool: call.name, error: errorMsg });
          }
        }
        
        conversationHistory.current.push({ tool: 'tool_result', args: JSON.stringify(toolResults, null, 2), source: 'system' });
        
        if (agentIsRunning.current) {
            setTimeout(() => executeAgentStep(), 0);
        }
      } else if (agentIsRunning.current) {
          // If the AI didn't call any tools, it has completed its turn. Pause for user input.
          setAgentState('paused');
          agentIsRunning.current = false; // Stop the execution loop.
          addLog({ text: "Agent has paused. You can provide a refinement or download the mod.", source: 'system' });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      addLog({ text: errorMessage, isError: true, source: 'system' });
      setAgentState('error');
      agentIsRunning.current = false;
    }
  }, [initialPrompt, files, addLog, tools]);

  const handleGenerate = () => {
    if (!initialPrompt.trim()) return;
    handleNewProject(false); 
    addLog({ text: `User goal: "${initialPrompt}"`, source: 'user' });
    conversationHistory.current.push({ text: `User goal: "${initialPrompt}"`, source: 'user' });
    agentIsRunning.current = true;
    executeAgentStep();
  };

  const handleAgentAction = () => {
    switch (agentState) {
        case 'waiting_for_approval':
            addLog({ text: 'User approved plan. Resuming agent.', source: 'user' });
            agentIsRunning.current = true;
            executeAgentStep();
            break;
        case 'working':
            agentIsRunning.current = false;
            setAgentState('paused');
            addLog({ text: 'Agent stopped by user.', source: 'system' });
            break;
        case 'paused':
        case 'error':
        case 'done':
            if (refinementPrompt.trim()) {
                addLog({ text: `User refinement: "${refinementPrompt}"`, source: 'user' });
                conversationHistory.current.push({ text: `User refinement: "${refinementPrompt}"`, source: 'user' });
                agentIsRunning.current = true;
                executeAgentStep(refinementPrompt);
                setRefinementPrompt('');
            } else {
                 addLog({ text: 'Resuming agent...', source: 'user' });
                 agentIsRunning.current = true;
                 executeAgentStep();
            }
            break;
    }
  };

  const handleFileSave = (filePath: string, newContent: string) => {
    const updatedFile: ModFile = { path: filePath, content: newContent, isBinary: false };
    setFiles(prevFiles => {
        const index = prevFiles.findIndex(f => f.path === filePath);
        if (index > -1) {
            const newFiles = [...prevFiles];
            newFiles[index] = updatedFile;
            return newFiles;
        }
        return prevFiles;
    });
    setSelectedFile(updatedFile);
    addLog({text: `User manually edited file: ${filePath}`, source: 'system'});
  };

  const handleDownload = () => {
    if (!projectSettings) {
        addLog({text: 'Cannot download: Project name not set.', isError: true, source: 'system'});
        return;
    }
    createMcaddonFile(files, projectSettings.projectName);
  };
  
  const handleNewProject = (clearPrompt = true) => {
    if (clearPrompt) {
      setInitialPrompt('');
    }
    setRefinementPrompt('');
    setFiles([]);
    setSelectedFile(null);
    setAgentState('idle');
    setProgressLog([]);
    setProjectSettings(null);
    setPlan(null);
    conversationHistory.current = [];
    agentIsRunning.current = false;
  }
  
  useEffect(() => {
    if (files.length > 0 && !selectedFile) {
        setSelectedFile(files[0]);
    } else if (files.length === 0) {
        setSelectedFile(null);
    }
  }, [files, selectedFile]);


  return (
    <div className="bg-background text-light min-h-screen flex flex-col font-sans">
        <Header onNewProject={handleNewProject} />
        <main className="flex-grow p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-1 h-full min-h-0">
                <ControlPanel 
                    initialPrompt={initialPrompt}
                    setInitialPrompt={setInitialPrompt}
                    refinementPrompt={refinementPrompt}
                    setRefinementPrompt={setRefinementPrompt}
                    onGenerate={handleGenerate}
                    agentState={agentState}
                    onAgentAction={handleAgentAction}
                    onDownload={handleDownload}
                    progressLog={progressLog}
                    projectSettings={projectSettings}
                    plan={plan}
                />
            </div>
            <div className="xl:col-span-2 h-full min-h-0">
                <RightPanel 
                    files={files}
                    selectedFile={selectedFile}
                    onFileSelect={setSelectedFile}
                    onFileSave={handleFileSave}
                    agentState={agentState}
                />
            </div>
        </main>
    </div>
  );
}

export default App;