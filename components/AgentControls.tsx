import React from 'react';
import { AgentState } from '../types.ts';

const StopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 12l-2.293 2.293a1 1 0 01-1.414 0L4 12m15 5l2.293 2.293a1 1 0 010 1.414L18 21l-2.293-2.293a1 1 0 010-1.414L18 15m-3-5l2.293 2.293a1 1 0 010 1.414L15 14l-2.293-2.293a1 1 0 010-1.414L15 8z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

interface AgentControlsProps {
    agentState: AgentState;
    onAgentAction: () => void;
}

export const AgentControls: React.FC<AgentControlsProps> = ({ agentState, onAgentAction }) => {
    
    const getButtonConfig = () => {
        switch(agentState) {
            case 'waiting_for_approval':
                 return {
                    text: 'Approve & Execute Plan',
                    icon: <CheckIcon />,
                    className: 'bg-green-600 hover:bg-green-700 shadow-green-600/30'
                };
            case 'done':
            case 'error':
                return {
                    text: 'Start Refining',
                    icon: <SparklesIcon />,
                    className: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'
                };
            case 'working':
                return {
                    text: 'Stop Agent',
                    icon: <StopIcon />,
                    className: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30'
                };
            case 'paused':
                return {
                    text: 'Resume Agent',
                    icon: <PlayIcon />,
                    className: 'bg-sky-600 hover:bg-sky-700 shadow-sky-600/30'
                };
            default:
                return null;
        }
    }

    const config = getButtonConfig();
    if (!config) return null;

    return (
        <div className="animate-fade-in mt-4">
            <button
                onClick={onAgentAction}
                className={`w-full inline-flex items-center justify-center font-bold px-6 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg text-white ${config.className}`}
            >
                {config.icon}
                {config.text}
            </button>
        </div>
    );
};