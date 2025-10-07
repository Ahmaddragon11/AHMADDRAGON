import React from 'react';
import { ProjectSettings as ProjectSettingsType } from '../types.ts';

interface ProjectSettingsProps {
    settings: ProjectSettingsType;
}

export const ProjectSettings: React.FC<ProjectSettingsProps> = ({ settings }) => {
    return (
        <div className="bg-dark border border-gray-700 rounded-lg p-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-gray-200 mb-3">Project Settings</h3>
            <div className="space-y-3">
                 <div>
                    <label className="block text-sm font-medium text-gray-400">Project Name</label>
                    <p className="mt-1 text-light bg-gray-900 p-2 rounded-md text-sm">{settings.projectName}</p>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400">Mod Description</label>
                     <p className="mt-1 text-light bg-gray-900 p-2 rounded-md text-sm">{settings.modDescription}</p>
                </div>
            </div>
        </div>
    );
};