/**
 * RatingStars Component
 *
 * Displays a colored star based on rating tier:
 * - 90-100: Gold star
 * - 80-89: Silver star
 * - 70-79: Bronze star
 * - 0-69: No star
 */

interface RatingStarsProps {
  rating: number;
  showNumber?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function RatingStars({ rating, showNumber = true, size = 'md' }: RatingStarsProps) {
  // Determine star color based on rating tier
  const getStarColor = () => {
    if (rating >= 90) return '#FFD700'; // Gold
    if (rating >= 80) return '#C0C0C0'; // Silver
    if (rating >= 70) return '#CD7F32'; // Bronze
    return 'none'; // No star for ratings below 70
  };

  // Determine star size
  const getStarSize = () => {
    switch (size) {
      case 'sm': return 16;
      case 'lg': return 32;
      default: return 20; // md
    }
  };

  const starColor = getStarColor();
  const starSize = getStarSize();
  const showStar = rating >= 70;

  // Determine text color based on rating
  const getTextColor = () => {
    if (rating >= 90) return 'text-yellow-600'; // Gold text
    if (rating >= 80) return 'text-gray-500'; // Silver text
    if (rating >= 70) return 'text-orange-700'; // Bronze text
    return 'text-gray-600'; // No special color
  };

  const textSizeClass = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="flex items-center gap-1">
      {showStar && (
        <svg
          width={starSize}
          height={starSize}
          viewBox="0 0 24 24"
          fill={starColor}
          stroke={starColor}
          strokeWidth="1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      )}
      {showNumber && (
        <span className={`font-semibold ${getTextColor()} ${textSizeClass}`}>
          {rating}
        </span>
      )}
    </div>
  );
}
