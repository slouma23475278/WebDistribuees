import React, { useState, useEffect, useRef } from 'react';
import { FaUser } from 'react-icons/fa';

const ParticipantCard = ({ participant }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imgRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Reset state when participant changes
    setImageLoaded(false);
    setImageError(false);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!participant.imageUrl) {
      setImageLoaded(true);
      return;
    }

    const img = imgRef.current;
    if (img) {
      // Check if image is already loaded (cached)
      if (img.complete && img.naturalHeight > 0) {
        setImageLoaded(true);
        return;
      }

      // Set up event listeners
      const handleLoad = () => {
        setImageLoaded(true);
        setImageError(false);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };

      const handleError = () => {
        setImageLoaded(true);
        setImageError(true);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };

      img.addEventListener('load', handleLoad);
      img.addEventListener('error', handleError);

      // Fallback timeout to hide shimmer after 3 seconds
      timeoutRef.current = setTimeout(() => {
        setImageLoaded(true);
      }, 3000);

      return () => {
        img.removeEventListener('load', handleLoad);
        img.removeEventListener('error', handleError);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [participant.imageUrl]);

  const showShimmer = !imageLoaded;
  const showFallback = imageLoaded && (!participant.imageUrl || imageError);

  return (
    <div className="flex items-center space-x-3 p-3 bg-white rounded-lg shadow-sm border">
      <div className="relative">
        {showShimmer && (
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
        )}
        {participant.imageUrl && (
          <img
            ref={imgRef}
            src={participant.imageUrl}
            alt={`${participant.name} avatar`}
            className={`w-8 h-8 rounded-full object-cover ${showShimmer ? 'hidden' : 'block'}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageLoaded(true);
              setImageError(true);
            }}
          />
        )}
        {showFallback && (
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <FaUser className="text-gray-600 text-sm" />
          </div>
        )}
      </div>
      <div>
        <p className="font-medium text-gray-900">{participant.name}</p>
        <p className="text-sm text-gray-500">{participant.role}</p>
      </div>
    </div>
  );
};

export default ParticipantCard;
