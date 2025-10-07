import React from 'react';
import { PromptForm } from './PromptForm.tsx';
import { AgentControls } from './AgentControls.tsx';
import { DownloadButton } from './DownloadButton.tsx';
import { ProgressDisplay } from './ProgressDisplay.tsx';
import { ProjectSettings } from './ProjectSettings.tsx';
import { PlanDisplay } from './PlanDisplay.tsx';
import { AgentState, LogEntry, ProjectSettings as ProjectSettingsType, Plan } from '../types.ts';

interface ControlPanelProps {
    initialPrompt: string;
    setInitialPrompt: (prompt: string) => void;
    refinementPrompt: string;
    setRefinementPrompt: (prompt: string) => void;
    onGenerate: () => void;
    agentState: AgentState;
    onAgentAction: () => void;
    onDownload: () => void;
    progressLog: LogEntry[];
    projectSettings: ProjectSettingsType | null;
    plan: Plan | null;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    initialPrompt,
    setInitialPrompt,
    refinementPrompt,
    setRefinementPrompt,
    onGenerate,
    agentState,
    onAgentAction,
    onDownload,
    progressLog,
    projectSettings,
    plan,
}) => {
    const showRefinement = ['done', 'working', 'paused', 'error', 'waiting_for_approval'].includes(agentState);
    const showPlan = plan && agentState === 'waiting_for_approval';

    return (
        <div className="bg-dark border border-gray-700 rounded-lg p-4 flex flex-col space-y-6 h-full">
            <PromptForm 
                initialPrompt={initialPrompt}
                setInitialPrompt={setInitialPrompt}
                onGenerate={onGenerate}
                agentState={agentState}
            />
            
            {projectSettings && (
                 <ProjectSettings settings={projectSettings} />
            )}

            {showPlan && <PlanDisplay plan={plan} />}

            {showRefinement && (
                <div className="animate-fade-in space-y-3">
                    <label htmlFor="refinePrompt" className="block text-lg font-semibold text-gray-300">
                        2. Refine Mod (Optional)
                    </label>
                     <textarea
                        id="refinePrompt"
                        placeholder="e.g., Change the robot's texture to red, or make it shoot lasers."
                        className="w-full h-24 p-3 bg-dark border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 resize-none text-light placeholder-gray-500"
                        value={refinementPrompt}
                        onChange={(e) => setRefinementPrompt(e.target.value)}
                        disabled={agentState === 'working'}
                    />
                    <AgentControls agentState={agentState} onAgentAction={onAgentAction} />
                </div>
            )}
            
            <div className="flex-grow min-h-0">
                <ProgressDisplay progressLog={progressLog} />
            </div>

            <DownloadButton onDownload={onDownload} agentState={agentState} />
        </div>
    );
};