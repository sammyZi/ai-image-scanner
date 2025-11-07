import { useEffect, useState } from 'react';
import { Camera } from 'react-native-vision-camera';

export default function usePermissions() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setGranted(status === 'authorized');
    })();
  }, []);

  return granted;
}
