import React, { useState, useEffect } from 'react';
import { ModFile } from '../types.ts';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';


interface ContentViewerProps {
    selectedFile: ModFile | null;
    onFileSave: (filePath: string, newContent: string) => void;
}

const getLanguage = (path: string) => {
    if (path.endsWith('.json')) return 'json';
    if (path.endsWith('.js')) return 'javascript';
    if (path.endsWith('.mcfunction')) return 'bash';
    return 'text';
}

export const ContentViewer: React.FC<ContentViewerProps> = ({ selectedFile, onFileSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editableContent, setEditableContent] = useState('');

    useEffect(() => {
        if (selectedFile) {
            setEditableContent(selectedFile.content);
            setIsEditing(false); // Reset editing state on file change
        }
    }, [selectedFile]);

    if (!selectedFile) {
        return (
            <div className="bg-dark border border-gray-700 rounded-lg h-full flex items-center justify-center p-4">
                <div className="text-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-semibold">No file selected</h3>
                    <p>Select a file from the explorer to view its content.</p>
                </div>
            </div>
        );
    }
    
    if (selectedFile.isBinary) {
         return (
            <div className="bg-dark border border-gray-700 rounded-lg h-full flex flex-col p-4">
                 <h3 className="text-xl font-semibold text-gray-200 mb-3 truncate" title={selectedFile.path}>{selectedFile.path}</h3>
                 <div className="overflow-auto flex-grow bg-gray-900 rounded-md p-2 flex items-center justify-center">
                     <img 
                        src={`data:image/png;base64,${selectedFile.content}`} 
                        alt={selectedFile.path}
                        className="max-w-full max-h-full object-contain"
                        style={{ imageRendering: 'pixelated' }}
                     />
                </div>
            </div>
        );
    }
    
    const hasChanges = editableContent !== selectedFile.content;

    const handleSave = () => {
        onFileSave(selectedFile.path, editableContent);
        setIsEditing(false);
    }

    return (
        <div className="bg-dark border border-gray-700 rounded-lg h-full flex flex-col p-4">
            <div className="flex justify-between items-center mb-3">
                 <h3 className="text-xl font-semibold text-gray-200 truncate" title={selectedFile.path}>{selectedFile.path}</h3>
                 <div>
                     {isEditing && hasChanges && (
                         <button onClick={handleSave} className="bg-primary hover:bg-green-600 text-white font-semibold px-4 py-1 rounded-lg transition-colors text-sm">
                             Save Changes
                         </button>
                     )}
                     <button onClick={() => setIsEditing(!isEditing)} className="ml-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold px-4 py-1 rounded-lg transition-colors text-sm">
                         {isEditing ? 'Cancel' : 'Edit'}
                     </button>
                 </div>
            </div>
            <div className="overflow-auto flex-grow bg-gray-900 rounded-md relative">
                {isEditing ? (
                    <textarea 
                        value={editableContent}
                        onChange={(e) => setEditableContent(e.target.value)}
                        className="w-full h-full p-4 text-sm font-mono bg-transparent text-gray-200 resize-none border-0 focus:ring-0"
                    />
                ) : (
                    <SyntaxHighlighter language={getLanguage(selectedFile.path)} style={atomDark} customStyle={{ margin: 0, height: '100%', backgroundColor: '#171717' }} codeTagProps={{style: {fontFamily: "inherit"}}}>
                        {selectedFile.content}
                    </SyntaxHighlighter>
                )}
            </div>
        </div>
    );
};