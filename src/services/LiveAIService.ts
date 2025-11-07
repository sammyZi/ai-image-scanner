import * as coco from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';

class LiveAIService {
  private model: coco.ObjectDetection | null = null;
  private busy = false;

  async initializeModel() {
    await tf.ready();
    this.model = await coco.load({ base: 'lite_mobilenet_v2' });
  }

  async processFrame(frame: any, dim: { width: number; height: number }) {
    if (!this.model || this.busy) return [];
    this.busy = true;
    try {
      // Convert frame to tensor
      const tensor = tf.experimental.frameToTensor(frame);
      const preds = await this.model.detect(tensor as any, 8, 0.4);
      tensor.dispose();
      return preds.map((p) => ({
        ...p,
        bbox: this.scaleBBox(p.bbox, dim)
      }));
    } finally {
      this.busy = false;
    }
  }

  private scaleBBox(bbox: number[], dim: { width: number; height: number }) {
    const [x, y, w, h] = bbox;
    const sx = dim.width / 300; // coco-ssd default input 300
    const sy = dim.height / 300;
    return [x * sx, y * sy, w * sx, h * sy] as [number, number, number, number];
  }
}

export const liveAIService = new LiveAIService();
