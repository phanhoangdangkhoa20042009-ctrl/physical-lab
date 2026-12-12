import React, { useState } from 'react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    fallbackSrc: string;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({ src, fallbackSrc, alt, ...props }) => {
    const [error, setError] = useState(false);

    return (
        <img
            src={error || !src ? fallbackSrc : src}
            alt={alt || "Image"}
            onError={() => setError(true)}
            {...props}
        />
    );
};

export default ImageWithFallback;
