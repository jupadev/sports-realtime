import { useState } from 'react';
import { broadcastAPI } from '../../services/api';

export default function CommentaryInput({ match, onSuccess }) {
  const [formData, setFormData] = useState({
    text: '',
    eventType: 'general',
    over: '',
    runs: '',
    isHighlight: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const eventTypes = {
    cricket: ['general', 'six', 'four', 'boundary', 'wicket', 'out'],
    football: ['general', 'goal', 'penalty', 'corner'],
    basketball: ['general', 'goal'],
    tennis: ['general']
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await broadcastAPI.addCommentary({
        matchId: match.id,
        text: formData.text,
        eventType: formData.eventType,
        over: formData.over || undefined,
        runs: formData.runs ? parseInt(formData.runs) : undefined,
        isHighlight: formData.isHighlight
      });

      setSuccess('Commentary added and broadcast to all clients!');
      setFormData({
        text: '',
        eventType: 'general',
        over: '',
        runs: '',
        isHighlight: false
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      debugger;
      setError(err.response?.data?.message || 'Failed to add commentary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h3 className="card-title">Add Commentary</h3>
        <p className="text-sm text-base-content/70 mb-4">
          {match.home_team} vs {match.away_team}
        </p>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success mb-4">
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-control mb-4">
            <label className="label">
              <span className="label-text">Commentary Text</span>
            </label>
            <textarea
              className="textarea textarea-bordered h-24"
              placeholder="Enter commentary..."
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Event Type</span>
              </label>
              <select
                className="select select-bordered"
                value={formData.eventType}
                onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
              >
                {(eventTypes[match.sport] || eventTypes.general).map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {match.sport === 'cricket' && (
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Over</span>
                </label>
                <input
                  type="text"
                  placeholder="12.3"
                  className="input input-bordered"
                  value={formData.over}
                  onChange={(e) => setFormData({ ...formData, over: e.target.value })}
                />
              </div>
            )}
          </div>

          {match.sport === 'cricket' && (
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Runs (optional)</span>
              </label>
              <input
                type="number"
                min="0"
                max="10"
                placeholder="Enter runs scored"
                className="input input-bordered"
                value={formData.runs}
                onChange={(e) => setFormData({ ...formData, runs: e.target.value })}
              />
            </div>
          )}

          <div className="form-control mb-6">
            <label className="label cursor-pointer justify-start gap-2">
              <input
                type="checkbox"
                className="checkbox"
                checked={formData.isHighlight}
                onChange={(e) => setFormData({ ...formData, isHighlight: e.target.checked })}
              />
              <span className="label-text">Mark as highlight</span>
            </label>
          </div>

          <button
            type="submit"
            className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? 'Broadcasting...' : '💬 Add & Broadcast Commentary'}
          </button>
        </form>
      </div>
    </div>
  );
}
