import type { INode } from "@/App";
import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Circle, Group, Line, Text } from "react-konva";
import useShape from "./hooks/useShape";

export interface IShapeProps {
  node: INode;
  setListPoints: (listPoints: INode[]) => void;
  listPoints: INode[];
  shapeIndex: number;
  guides?: { x: number[]; y: number[] };
  setGuides: (guides: { x: number[]; y: number[] }) => void;
}

const Shape = ({
  node,
  setListPoints,
  listPoints,
  shapeIndex,
  setGuides,
}: IShapeProps) => {
  const {
    handleDragGroup,
    handleDragEnd,
    handleDoubleClick,
    handleShapeClick,
    doubleClick,
    handleCornerResize,
    handleDragMove,
    insertMidPoint,
  } = useShape({
    setListPoints,
    listPoints,
    setGuides,
    shapeIndex,
    node,
  });
  const shapeRef: any = useRef(null);
  const trRef = useRef<Konva.Transformer>(null);
  useEffect(() => {
    if (node.selected) {
      // we need to attach transformer manually
      trRef.current?.nodes([shapeRef.current]);
    }
  }, [node.selected]);

  const handleStretch = (e: any, sideIndex: number) => {
    const dragX = e.target.x();
    const dragY = e.target.y();

    const updatedPoints = [...node.points];
    const pointAIndex = sideIndex;
    const pointBIndex = (sideIndex + 1) % updatedPoints.length;

    const pointA = updatedPoints[pointAIndex];
    const pointB = updatedPoints[pointBIndex];

    const deltaX = pointB[0] - pointA[0];
    const deltaY = pointB[1] - pointA[1];

    const isVertical = deltaX === 0;
    const isHorizontal = deltaY === 0;

    const newA = [...pointA];
    const newB = [...pointB];

    if (isVertical) {
      newA[0] = dragX;
      newB[0] = dragX;
    } else if (isHorizontal) {
      newA[1] = dragY;
      newB[1] = dragY;
    } else {
      // Segmento inclinado
      const [x1, y1] = pointA;
      const [x2, y2] = pointB;

      // Vector del segmento
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.hypot(dx, dy);

      // Vector unitario perpendicular (normal) al segmento
      const nx = -dy / length;
      const ny = dx / length;

      // Movimiento del mouse desde el centro del segmento
      const centerX = (x1 + x2) / 2;
      const centerY = (y1 + y2) / 2;
      const dragVectorX = dragX - centerX;
      const dragVectorY = dragY - centerY;

      // Proyección del drag en la dirección normal
      const projection = dragVectorX * nx + dragVectorY * ny;

      // Desplazamos los puntos según esa proyección
      const offsetX = nx * projection;
      const offsetY = ny * projection;

      newA[0] += offsetX;
      newA[1] += offsetY;
      newB[0] += offsetX;
      newB[1] += offsetY;
    }

    updatedPoints[pointAIndex] = newA;
    updatedPoints[pointBIndex] = newB;

    const newListPoints = [...listPoints];
    newListPoints[shapeIndex] = {
      ...node,
      points: updatedPoints,
    };

    setListPoints(newListPoints);
  };
  return (
    <Group
      draggable={node.selected}
      onDragMove={handleDragGroup}
      onDragEnd={handleDragEnd}
    >
      <Line
        points={node.points.flat()}
        closed
        ref={shapeRef}
        fill={node.selected ? "rgba(173, 216, 230, 0.3)" : "lightgray"}
        stroke={node.selected ? "blue" : "black"}
        strokeWidth={node.selected ? 3 : 2}
        onDblClick={handleDoubleClick}
        onClick={handleShapeClick}
      />

      {/* 🔵 Vértices arrastrables - solo visibles si está seleccionado */}
      {node.selected &&
        node.points.map(([x, y], i) =>
          !doubleClick ? (
            <Circle
              key={`point-${shapeIndex}-${i}`}
              x={x}
              y={y}
              radius={6}
              fill="red"
              draggable
              onDragMove={(e) => handleCornerResize(i, e)}
            />
          ) : (
            <Circle
              key={`point-${shapeIndex}-${i}`}
              x={x}
              y={y}
              radius={6}
              fill="blue"
              draggable
              onDragMove={(e) => handleDragMove(i, e)}
            />
          )
        )}
      <Text
        draggable
        text={node?.label ?? ""}
        x={node.points[0][0] + 5}
        y={node.points[0][1] + 5}
        fontSize={20}
      />
      {/* 🟢 Puntos intermedios clickeables - solo visibles si está seleccionado */}
      {node.selected &&
        node.points.map((point, i) => {
          const nextIndex = (i + 1) % node.points.length;
          const midX = (point[0] + node.points[nextIndex][0]) / 2;
          const midY = (point[1] + node.points[nextIndex][1]) / 2;
          return (
            <Circle
              key={`mid-${shapeIndex}-${i}`}
              x={midX}
              y={midY}
              radius={5}
              fill="green"
              draggable={!doubleClick}
              onDragMove={(e) => !doubleClick && handleStretch(e, i)}
              onClick={() => doubleClick && insertMidPoint(i, nextIndex)}
              opacity={0.5}
            />
          );
        })}
    </Group>
  );
};

export default Shape;
