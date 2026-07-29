export type AppSound =
  | 'actionCompleted'
  | 'actionFailed'
  | 'click'
  | 'droplet'
  | 'glassy'
  | 'notification';

const soundFiles: Record<AppSound, string> = {
  actionCompleted: '/sound_effects/action_completed_successfully.mp3',
  actionFailed: '/sound_effects/action_failed.mp3',
  click: '/sound_effects/click_sound.mp3',
  droplet: '/sound_effects/droplet.mp3',
  glassy: '/sound_effects/glassy.mp3',
  notification: '/sound_effects/notification_sound.mp3',
};

const volumeBySound: Record<AppSound, number> = {
  actionCompleted: 0.48,
  actionFailed: 0.5,
  click: 0.3,
  droplet: 0.34,
  glassy: 0.35,
  notification: 0.44,
};

export function playAppSound(sound: AppSound) {
  if (typeof window === 'undefined') return;

  const audio = new Audio(soundFiles[sound]);
  audio.volume = volumeBySound[sound];
  audio.play().catch(() => {
    // Browsers can block autoplay until the first user gesture.
  });
}
