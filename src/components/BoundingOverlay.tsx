import { Canvas, Rect, Text } from '@shopify/react-native-skia';
import React from 'react';

interface Box {
  bbox: [number, number, number, number];
  class: string;
  score: number;
}

type Props = {
  boxes: Box[];
};

export default function BoundingOverlay({ boxes }: Props) {
  return (
    <Canvas style={{ flex: 1 }} pointerEvents="none">
      {boxes.map((box, i) => {
        const [x, y, w, h] = box.bbox;
        const label = `${box.class} ${Math.round(box.score * 100)}%`;
        return (
          <React.Fragment key={i.toString()}>
            <Rect
              x={x}
              y={y}
              width={w}
              height={h}
              color="transparent"
              style="stroke"
              strokeWidth={3}
              strokeJoin="round"
              strokeColor="#00FF00"
            />
            <Text x={x} y={Math.max(y - 4, 12)} text={label} color="#00FF00" size={14} />
          </React.Fragment>
        );
      })}
    </Canvas>
  );
}
