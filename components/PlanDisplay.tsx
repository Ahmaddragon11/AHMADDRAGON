import React from 'react';
import { Plan } from '../types.ts';

interface PlanDisplayProps {
    plan: Plan;
}

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan }) => {
    return (
        <div className="bg-dark border border-gray-700 rounded-lg p-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-gray-200 mb-3">Execution Plan</h3>
            <p className="text-sm text-gray-400 mb-4">The AI will perform the following steps. Review and approve to continue.</p>
            <ol className="list-decimal list-inside space-y-3">
                {plan.map((step, index) => (
                    <li key={index} className="text-light">
                        <span className="font-bold">{step.title}</span>
                        <p className="text-sm text-gray-300 ml-5 mt-1">{step.description}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
};