import React from 'react';
import { ModFile } from '../types.ts';

interface FileExplorerProps {
    files: ModFile[];
    selectedFile: ModFile | null;
    onFileSelect: (file: ModFile) => void;
}

const getFileIcon = (path: string) => {
    if (path.endsWith('.json')) return '📄';
    if (path.endsWith('.js')) return '📜';
    if (path.endsWith('.png')) return '🖼️';
    if (path.endsWith('.mcfunction')) return '⚙️';
    return '❔';
};

const sortFiles = (a: ModFile, b: ModFile) => {
    return a.path.localeCompare(b.path);
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ files, selectedFile, onFileSelect }) => {
    
    const behaviorPackFiles = files.filter(f => f.path.startsWith('behavior_pack/')).sort(sortFiles);
    const resourcePackFiles = files.filter(f => f.path.startsWith('resource_pack/')).sort(sortFiles);
    const otherFiles = files.filter(f => !f.path.startsWith('behavior_pack/') && !f.path.startsWith('resource_pack/')).sort(sortFiles);

    const renderFileList = (fileList: ModFile[], packPrefix: string) => (
        <ul className="space-y-1">
            {fileList.map(file => (
                <li key={file.path}>
                    <button
                        onClick={() => onFileSelect(file)}
                        className={`w-full text-left px-3 py-2 rounded-md transition-colors duration-150 flex items-center ${
                            selectedFile?.path === file.path ? 'bg-primary/30 text-light' : 'hover:bg-gray-700 text-gray-300'
                        }`}
                    >
                        <span className="mr-2">{getFileIcon(file.path)}</span>
                        <span className="truncate">{file.path.replace(packPrefix, '')}</span>
                    </button>
                </li>
            ))}
        </ul>
    );

    return (
        <div className="bg-dark border border-gray-700 rounded-lg h-full flex flex-col p-4">
             <h3 className="text-xl font-semibold text-gray-200 mb-3 px-2">File Explorer</h3>
            <div className="overflow-y-auto flex-grow">
                 {files.length === 0 ? (
                    <p className="text-gray-500 px-2">No files generated yet.</p>
                ) : (
                    <div className="space-y-4">
                        {behaviorPackFiles.length > 0 && (
                             <div>
                                <h4 className="font-bold text-gray-400 my-2 px-2">Behavior Pack</h4>
                                {renderFileList(behaviorPackFiles, 'behavior_pack/')}
                            </div>
                        )}
                        {resourcePackFiles.length > 0 && (
                            <div>
                                <h4 className="font-bold text-gray-400 my-2 px-2">Resource Pack</h4>
                                {renderFileList(resourcePackFiles, 'resource_pack/')}
                            </div>
                        )}
                        {otherFiles.length > 0 && (
                             <div>
                                <h4 className="font-bold text-gray-400 my-2 px-2">Other</h4>
                                {renderFileList(otherFiles, '')}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};