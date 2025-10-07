import React from 'react';
import { AgentState } from '../types.ts';

interface DownloadButtonProps {
    onDownload: () => void;
    agentState: AgentState;
}

const DownloadIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

export const DownloadButton: React.FC<DownloadButtonProps> = ({ onDownload, agentState }) => {
    const disabled = !['done', 'paused', 'error'].includes(agentState);
    
    return (
        <div className="mt-auto">
            <button
                onClick={onDownload}
                disabled={disabled}
                className="w-full inline-flex items-center justify-center bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold px-6 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg disabled:shadow-none"
            >
            <DownloadIcon />
                Download .mcaddon
            </button>
        </div>
    );
};