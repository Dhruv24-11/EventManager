// hooks/notifications/useAttentionChannelSound.js
// Requirements:
// 1) Android: put alert.mp3 in android/app/src/main/res/raw/alert.mp3 and rebuild
// 2) iOS: add alert.mp3 to Copy Bundle Resources in Xcode

import { useEffect, useRef } from 'react';
import Sound from 'react-native-sound';
import { OneSignal } from 'react-native-onesignal';

const getChannelIdFromEvent = (event) => {
  // Android channel id usually lives here
  const androidId =
    event?.notification?.android?.channelId ||
    event?.notification?.androidNotificationChannelId;

  // Fallback to a custom field if you send it from server
  const customId =
    event?.notification?.additionalData?.external_android_channel_id;

  return androidId || customId || null;
};

export default function useAttentionChannelSound({
  channelId = 'needs_attention_channel',
  soundFile = 'alert.mp3',
  onClick, // function(notificationData)
} = {}) {
  const soundRef = useRef(null);

  useEffect(() => {
    try {
      // iOS will play even in silent switch with Playback category
      Sound.setCategory('Playback');
    } catch (e) {
      // noop
    }

    const s = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('Sound load failed', error);
        return;
      }
      soundRef.current = s;
      // console.log('Sound loaded, duration', s.getDuration());
    });

    return () => {
      try {
        soundRef.current?.release();
      } catch {}
      soundRef.current = null;
    };
  }, [soundFile]);

  const playCustomSound = () => {
    const s = soundRef.current;
    if (!s) return;
    s.setVolume(1.0);
    s.play((ok) => {
      if (!ok) console.log('Sound play failed');
    });
  };

  useEffect(() => {
    const onForeground = (event) => {
      const evtChannel = getChannelIdFromEvent(event);

      if (evtChannel === channelId) {
        // We want our custom sound then show the notification
        try {
          event.preventDefault();
        } catch {}
        playCustomSound();
        setTimeout(() => {
          try {
            event.notification.display();
          } catch {}
        }, 300);
      } else {
        // Default show
        try {
          event.notification.display();
        } catch {}
      }
    };

    const onClickInternal = (event) => {
      const data = event?.notification?.additionalData;
      if (typeof onClick === 'function') onClick(data);
    };

    OneSignal.Notifications.addEventListener('foregroundWillDisplay', onForeground);
    OneSignal.Notifications.addEventListener('click', onClickInternal);

    return () => {
      OneSignal.Notifications.removeEventListener('foregroundWillDisplay', onForeground);
      OneSignal.Notifications.removeEventListener('click', onClickInternal);
    };
  }, [channelId, onClick]);
}
