import React from 'react';

const RobotIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-primary" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
        <path d="M8 11.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm8 0c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5z" />
        <path d="M12 15c-2.33 0-4.31 1.46-5.11 3.5h10.22c-.8-2.04-2.78-3.5-5.11-3.5z" />
        <path d="M7.5 7h9v1.5h-9z" />
    </svg>
);

interface HeaderProps {
    onNewProject: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewProject }) => {
    return (
        <header className="text-center relative py-4">
             <div className="flex justify-center items-center">
                <div className="inline-block p-3 bg-secondary rounded-full shadow-lg">
                   <RobotIcon />
                </div>
                <div className="ml-4 text-left">
                     <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-primary">
                        Autonomous Minecraft Mod Builder
                    </h1>
                    <p className="text-sm text-gray-400">
                        Describe an idea, and let the AI agent build and refine a complete `.mcaddon` file.
                    </p>
                </div>
             </div>
            <button 
                onClick={onNewProject}
                className="absolute top-1/2 right-4 -translate-y-1/2 bg-gray-700 hover:bg-gray-600 text-light font-semibold px-4 py-2 rounded-lg transition-colors duration-200"
            >
                New Project
            </button>
        </header>
    );
};