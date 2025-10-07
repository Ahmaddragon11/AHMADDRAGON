import React from 'react';
import { FileExplorer } from './FileExplorer.tsx';
import { ContentViewer } from './ContentViewer.tsx';
import { ModFile, AgentState } from '../types.ts';

interface RightPanelProps {
    files: ModFile[];
    selectedFile: ModFile | null;
    onFileSelect: (file: ModFile) => void;
    onFileSave: (filePath: string, newContent: string) => void;
    agentState: AgentState;
}

export const RightPanel: React.FC<RightPanelProps> = ({ files, selectedFile, onFileSelect, onFileSave, agentState }) => {
    if (agentState === 'idle' && files.length === 0) {
        return (
             <div className="bg-dark border border-gray-700 rounded-lg h-full flex items-center justify-center p-4 col-span-2">
                <div className="text-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <h3 className="text-2xl font-bold">Ready to build your mod.</h3>
                    <p className="mt-2">Enter your idea on the left and click "Generate Mod" to begin.</p>
                </div>
            </div>
        )
    }
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div className="lg:col-span-1 h-full min-h-[400px]">
                 <FileExplorer 
                    files={files}
                    selectedFile={selectedFile}
                    onFileSelect={onFileSelect}
                />
            </div>
            <div className="lg:col-span-2 h-full min-h-[400px]">
                <ContentViewer selectedFile={selectedFile} onFileSave={onFileSave} />
            </div>
        </div>
    );
};