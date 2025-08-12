import Shape from "@/components/Shape/Shape";
import { useState } from "react";
import { Layer, Line, Stage } from "react-konva";

export interface INode {
  id: string;
  points: number[][];
  label?: string;
  selected: boolean;
}

const App = () => {
  const [guides, setGuides] = useState<{ x: number[]; y: number[] }>({
    x: [],
    y: [],
  });

  const [listPoints, setListPoints] = useState<INode[]>([
    {
      id: "node-1",
      selected: false,
      label: "node 1",
      points: [
        [100, 100],
        [600, 100],
        [600, 600],
        [100, 600],
      ],
    },
    {
      id: "node-2",
      selected: false,
      label: "node 2",
      points: [
        [200, 200],
        [200, 300],
        [300, 300],
        [300, 200],
      ],
    },
    {
      id: "node-3",
      selected: false,
      label: "node 3",
      points: [
        [50, 50],
        [200, 50],
        [200, 200],
        [50, 200],
      ],
    },
    {
      id: "node-4",
      selected: false,
      label: "node 4",
      points: [
        [50, 50],
        [200, 50],
        [200, 200],
      ],
    },
  ]);

  const handleStageClick = (e: any) => {
    // Si se hace clic en el Stage (no en una forma), deseleccionar todas
    if (e.target === e.target.getStage()) {
      const newListPoints = listPoints.map((node) => ({
        ...node,
        selected: false,
      }));
      setListPoints(newListPoints);
    }
  };

  return (
    <Stage
      width={window.innerWidth}
      height={window.innerHeight}
      onClick={handleStageClick}
    >
      <Layer>
        {listPoints.map((node, index) => (
          <Shape
            key={node.id}
            node={node}
            setListPoints={setListPoints}
            listPoints={listPoints}
            shapeIndex={index}
            guides={guides}
            setGuides={setGuides}
          />
        ))}
        {guides.x.map((x, idx) => (
          <Line
            key={`guide-x-${idx}`}
            points={[x, 0, x, window.innerHeight]}
            stroke="blue"
            dash={[4, 4]}
            strokeWidth={1}
          />
        ))}

        {guides.y.map((y, idx) => (
          <Line
            key={`guide-y-${idx}`}
            points={[0, y, window.innerWidth, y]}
            stroke="red"
            dash={[4, 4]}
            strokeWidth={1}
          />
        ))}
      </Layer>
    </Stage>
  );
};

export default App;
