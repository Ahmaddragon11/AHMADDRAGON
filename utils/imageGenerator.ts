export function generateImagePlaceholder(width: number, height: number, color: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            return reject(new Error('Could not get canvas context'));
        }

        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/png');
        // The result from toDataURL is "data:image/png;base64,ENCODED_STRING"
        // We only need the encoded string part.
        const base64String = dataUrl.split(',')[1];
        resolve(base64String);
    });
}
