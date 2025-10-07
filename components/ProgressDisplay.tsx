import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types.ts';

interface ProgressDisplayProps {
    progressLog: LogEntry[];
}

const getToolIcon = (toolName: string) => {
    switch(toolName) {
        case 'list_files': return '🗂️';
        case 'read_file': return '📖';
        case 'create_or_modify_file': return '✏️';
        case 'delete_file': return '🗑️';
        case 'generate_uuid': return '🆔';
        case 'generate_image_placeholder': return '🎨';
        case 'set_project_settings': return '⚙️';
        case 'validate_json': return '✔️';
        case 'finish_task': return '🏁';
        case 'create_plan': return '📝';
        default: return '🤖';
    }
};

const LogItem: React.FC<{ log: LogEntry }> = ({ log }) => {
    const isError = log.isError;

    if (log.plan) {
        return (
            <div className="flex items-start text-sm mb-1">
                <span className="mr-3 text-lg" title="create_plan">📝</span>
                <div className="flex-1">
                    <p className="text-sky-300 font-semibold">Plan Created</p>
                     <div className="text-xs text-gray-400 whitespace-pre-wrap break-all border-l-2 border-gray-600 pl-2 mt-1 space-y-1">
                        {log.plan.map((step, index) => (
                            <div key={index}>
                                <p className="font-semibold text-gray-300">{index + 1}. {step.title}</p>
                                <p className="pl-3">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }
    
    if (log.tool && !['tool_code', 'tool_result'].includes(log.tool)) {
        return (
             <div className="flex items-start text-sm mb-1">
                <span className="mr-3 text-lg" title={log.tool}>{getToolIcon(log.tool)}</span>
                <div className="flex-1">
                    <p className="text-sky-300 font-semibold">{log.tool}</p>
                    <pre className="text-xs text-gray-400 whitespace-pre-wrap break-all">{log.args}</pre>
                </div>
            </div>
        )
    }

    const getSourceIcon = () => {
        switch(log.source) {
            case 'user': return '👤';
            case 'system': return '⚙️';
            default: return '>';
        }
    }

    return (
        <div className="flex items-start text-sm">
            <span className={`mr-3 ${isError ? 'text-red-400' : 'text-primary'}`}>{getSourceIcon()}</span>
            <p className={`flex-1 break-words ${isError ? 'text-red-400' : 'text-gray-300'}`}>{log.text}</p>
        </div>
    );
}

export const ProgressDisplay: React.FC<ProgressDisplayProps> = ({ progressLog }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [progressLog]);

    return (
        <div className="bg-dark border border-gray-700 rounded-lg p-4 h-full flex flex-col animate-fade-in flex-grow min-h-0">
            <h3 className="text-xl font-semibold mb-3 text-gray-200">AI Agent Progress</h3>
            <div ref={scrollRef} className="overflow-y-auto flex-grow bg-gray-900 rounded-md p-3 font-mono space-y-2">
                {progressLog.map((log, index) => (
                    <LogItem key={index} log={log} />
                ))}
                 {progressLog.length === 0 && (
                    <p className="text-gray-500 text-sm">Progress will be shown here...</p>
                )}
            </div>
        </div>
    );
};