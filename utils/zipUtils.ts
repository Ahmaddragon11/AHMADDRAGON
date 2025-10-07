import JSZip from 'jszip';
import { ModFile } from '../types.ts';

export async function createMcaddonFile(files: ModFile[], projectName: string): Promise<void> {
    const zip = new JSZip();

    files.forEach(file => {
        // JSZip's file method handles both string and binary data (as base64)
        const options = file.isBinary ? { base64: true } : undefined;
        zip.file(file.path, file.content, options);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    
    const safeProjectName = projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `${safeProjectName || 'generated_mod'}.mcaddon`;

    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}