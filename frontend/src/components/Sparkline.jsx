const Sparkline = ({ data = [], color = 'purple' }) => {
  // Generate mock data if none provided
  const points = data.length > 0 
    ? data 
    : [0.2, 0.4, 0.3, 0.6, 0.5, 0.7, 0.6, 0.8];
  
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  
  const normalizedPoints = points.map(p => (p - min) / range);
  const width = 60;
  const height = 24;
  const padding = 2;
  const stepX = (width - padding * 2) / (normalizedPoints.length - 1);
  
  const pathData = normalizedPoints
    .map((point, index) => {
      const x = padding + index * stepX;
      const y = height - padding - point * (height - padding * 2);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
  
  const colorClasses = {
    purple: 'stroke-purple-400',
    emerald: 'stroke-emerald-400',
    pink: 'stroke-pink-400',
    cyan: 'stroke-cyan-400'
  };
  
  return (
    <svg width={width} height={height} className="opacity-70">
      <path
        d={pathData}
        fill="none"
        strokeWidth="2"
        className={colorClasses[color] || colorClasses.purple}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Sparkline;

