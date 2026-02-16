export default function CommentaryFeed({ commentary, loading }) {
  const getEventIcon = (eventType) => {
    const icons = {
      six: '6️⃣',
      four: '4️⃣',
      boundary: '🎯',
      wicket: '🔴',
      out: '❌',
      goal: '⚽',
      penalty: '🟨',
      corner: '🚩',
      general: '💬'
    };
    return icons[eventType] || '💬';
  };

  const getEventColor = (eventType) => {
    const colors = {
      six: 'border-purple-500 bg-purple-50',
      four: 'border-blue-500 bg-blue-50',
      boundary: 'border-green-500 bg-green-50',
      wicket: 'border-red-500 bg-red-50',
      out: 'border-red-500 bg-red-50',
      goal: 'border-green-500 bg-green-50',
      penalty: 'border-yellow-500 bg-yellow-50',
      corner: 'border-blue-500 bg-blue-50',
      general: 'border-base-300 bg-base-100'
    };
    return colors[eventType] || 'border-base-300 bg-base-100';
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <span className="loading loading-spinner loading-md"></span>
      </div>
    );
  }

  if (!commentary || commentary.length === 0) {
    return (
      <div className="text-center py-8 text-base-content/60">
        <p>No commentary available yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {commentary.map((item, index) => (
        <div
          key={item.id || index}
          className={`card border-l-4 ${getEventColor(item.event_type)} shadow-sm commentary-item-enter`}
        >
          <div className="card-body p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">{getEventIcon(item.event_type)}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {item.over && (
                    <span className="badge badge-sm badge-ghost">{item.over}</span>
                  )}
                  {item.runs !== null && item.runs !== undefined && (
                    <span className="badge badge-sm badge-primary">{item.runs} runs</span>
                  )}
                  {item.is_highlight && (
                    <span className="badge badge-sm badge-warning">Highlight</span>
                  )}
                  <span className="text-xs text-base-content/60 ml-auto">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className={`text-sm ${item.is_highlight ? 'font-semibold' : ''}`}>
                  {item.text}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
