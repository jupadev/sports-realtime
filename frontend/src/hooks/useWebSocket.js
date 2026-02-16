import { useEffect, useState } from 'react';
import wsService from '../services/websocket';

export function useWebSocket(matchId) {
  const [matchData, setMatchData] = useState(null);
  const [commentary, setCommentary] = useState([]);
  const [isConnected, setIsConnected] = useState(wsService.isConnected);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!matchId) return;

    // Handler for initial match data
    const handleInitial = (message) => {
      if (message.matchId === matchId) {
        setMatchData(message.data.match);
        setCommentary(message.data.commentary || []);
        setIsLoading(false);
      }
    };

    // Handler for score updates
    const handleScoreUpdate = (message) => {
      if (message.matchId === matchId) {
        setMatchData(prev => ({
          ...prev,
          home_score: message.data.homeScore,
          away_score: message.data.awayScore,
          current_over: message.data.currentOver,
          status: message.data.status,
          updated_at: message.data.updatedAt
        }));
      }
    };

    // Handler for new commentary
    const handleCommentary = (message) => {
      if (message.matchId === matchId) {
        setCommentary(prev => [message.data, ...prev]);
      }
    };

    // Handler for match status change
    const handleStatus = (message) => {
      if (message.matchId === matchId) {
        setMatchData(prev => ({
          ...prev,
          status: message.status
        }));
      }
    };

    // Handler for connection status
    const handleConnected = () => {
      setIsConnected(true);
      // Re-subscribe after reconnection
      wsService.send({ type: 'subscribe', matchId });
    };

    const handleDisconnected = () => {
      setIsConnected(false);
    };

    // Subscribe to events FIRST (before sending subscribe message)
    wsService.subscribe('match:initial', handleInitial);
    wsService.subscribe('score:update', handleScoreUpdate);
    wsService.subscribe('commentary:new', handleCommentary);
    wsService.subscribe('match:status', handleStatus);
    wsService.subscribe('connected', handleConnected);
    wsService.subscribe('disconnected', handleDisconnected);

    // THEN send initial subscribe (will be queued if not connected yet)
    wsService.send({
      type: 'subscribe',
      matchId
    });

    // Cleanup
    return () => {
      // Unsubscribe from match
      wsService.send({
        type: 'unsubscribe',
        matchId
      });

      // Remove event handlers
      wsService.unsubscribe('match:initial', handleInitial);
      wsService.unsubscribe('score:update', handleScoreUpdate);
      wsService.unsubscribe('commentary:new', handleCommentary);
      wsService.unsubscribe('match:status', handleStatus);
      wsService.unsubscribe('connected', handleConnected);
      wsService.unsubscribe('disconnected', handleDisconnected);
    };
  }, [matchId]);

  return { matchData, commentary, isConnected, isLoading };
}
