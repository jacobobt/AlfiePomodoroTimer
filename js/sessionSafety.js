(function createSessionSafety() {
  // Las constantes están en segundos porque el temporizador trabaja en esa unidad.
  const LONG_SESSION_THRESHOLD_SECONDS = 60 * 60;
  const CHECKPOINT_INTERVAL_SECONDS = 45 * 60;
  const CHECKPOINT_GRACE_SECONDS = 2 * 60;

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function shouldUseCheckpoints(totalSeconds, enabled) {
    return Boolean(enabled) && totalSeconds > LONG_SESSION_THRESHOLD_SECONDS;
  }

  function getElapsedSeconds(totalSeconds, remainingSeconds) {
    return clamp(totalSeconds - remainingSeconds, 0, totalSeconds);
  }

  function getNextCheckpointElapsed(elapsedSeconds) {
    return elapsedSeconds + CHECKPOINT_INTERVAL_SECONDS;
  }

  function getRemainingAtCheckpoint(totalSeconds, checkpointElapsedSeconds) {
    return clamp(totalSeconds - checkpointElapsedSeconds, 0, totalSeconds);
  }

  window.AlfieSessionSafety = {
    LONG_SESSION_THRESHOLD_SECONDS,
    CHECKPOINT_INTERVAL_SECONDS,
    CHECKPOINT_GRACE_SECONDS,
    shouldUseCheckpoints,
    getElapsedSeconds,
    getNextCheckpointElapsed,
    getRemainingAtCheckpoint,
  };
})();
