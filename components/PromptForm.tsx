import React from 'react';
import { AgentState } from '../types.ts';

interface PromptFormProps {
    initialPrompt: string;
    setInitialPrompt: (prompt: string) => void;
    onGenerate: () => void;
    agentState: AgentState;
}

const getButtonState = (state: AgentState): { text: string; disabled: boolean } => {
    switch (state) {
        case 'working':
        case 'waiting_for_approval':
            return { text: 'Building...', disabled: true };
        case 'paused':
        case 'done':
        case 'error':
             return { text: 'Build Complete', disabled: true };
        case 'idle':
        default:
            return { text: 'Generate Mod', disabled: false };
    }
}

export const PromptForm: React.FC<PromptFormProps> = ({ initialPrompt, setInitialPrompt, onGenerate, agentState }) => {
    const { text, disabled } = getButtonState(agentState);
    const isIdle = agentState === 'idle';

    return (
        <div className={!isIdle ? 'opacity-60' : ''}>
            <label htmlFor="userPrompt" className="block text-lg font-semibold text-gray-300 mb-2">
                1. Describe Your Mod Idea
            </label>
            <textarea
                id="userPrompt"
                placeholder="e.g., A friendly robot that follows you and carries your items."
                className="w-full h-32 p-3 bg-dark border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 resize-none text-light placeholder-gray-500"
                value={initialPrompt}
                onChange={(e) => setInitialPrompt(e.target.value)}
                disabled={!isIdle}
            />
             {isIdle && (
                <button
                    id="generateBtn"
                    onClick={onGenerate}
                    disabled={disabled || !initialPrompt}
                    className="mt-4 w-full sm:w-auto float-right bg-primary hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 flex items-center justify-center space-x-2"
                >
                    <span>{text}</span>
                </button>
            )}
        </div>
    );
};