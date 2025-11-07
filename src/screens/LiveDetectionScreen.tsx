import BoundingOverlay from '@components/BoundingOverlay';
import LoadingView from '@components/LoadingView';
import usePermissions from '@hooks/usePermissions';
import { liveAIService } from '@services/LiveAIService';
import fpsLimiter from '@utils/fpsLimiter';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { runOnJS } from 'react-native-reanimated';
import { Camera, useCameraDevice, useFrameProcessor } from 'react-native-vision-camera';

export default function LiveDetectionScreen() {
  const device = useCameraDevice('back');
  const permissionsGranted = usePermissions();
  const [boxes, setBoxes] = useState([]);
  const [ready, setReady] = useState(false);

  // Limit inference to 10 FPS to keep UI smooth
  const limiter = fpsLimiter(100);

  useEffect(() => {
    (async () => {
      if (permissionsGranted) {
        await liveAIService.initializeModel();
        setReady(true);
      }
    })();
  }, [permissionsGranted]);

  const onDetections = (detections: any) => {
    setBoxes(detections);
  };

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    if (!ready || !limiter()) return;
    const { width, height } = frame;
    liveAIService
      .processFrame(frame, { width, height })
      .then((dets) => runOnJS(onDetections)(dets))
      .catch(() => {});
  }, [ready]);

  if (!device || !permissionsGranted) return <LoadingView text="Waiting for camera permission..." />;
  if (!ready) return <LoadingView text="Initializing AI engine..." />;

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive
        frameProcessor={frameProcessor}
        fps={30}
      />
      <BoundingOverlay boxes={boxes} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000'
  }
});
