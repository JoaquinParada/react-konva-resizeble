import { useState } from "react";
import type { IShapeProps } from "../Shape";

const useShape = ({
  setListPoints,
  listPoints,
  setGuides,
  node,
  shapeIndex,
}: IShapeProps) => {
  const [doubleClick, setSetDoubleClick] = useState(false);

  const insertMidPoint = (indexA: number, indexB: number) => {
    const p1 = node.points[indexA];
    const p2 = node.points[indexB];
    const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const newPoints = [...node.points];
    newPoints.splice(indexB, 0, mid); // insertar antes de indexB

    // Actualizar la lista completa de nodos
    const newListPoints = [...listPoints];
    newListPoints[shapeIndex] = {
      ...node,
      points: newPoints,
    };
    setListPoints(newListPoints);
  };

  const handleDragMove = (index: number, e: any) => {
    const newPoints = [...node.points];
    newPoints[index] = [e.target.x(), e.target.y()];

    // Actualizar la lista completa de nodos
    const newListPoints = [...listPoints];
    newListPoints[shapeIndex] = {
      ...node,
      points: newPoints,
    };
    setListPoints(newListPoints);
  };

  const handleShapeClick = () => {
    // Deseleccionar todos los nodos y seleccionar el actual
    const newListPoints = listPoints.map((n, i) => ({
      ...n,
      selected: i === shapeIndex,
    }));
    setListPoints(newListPoints);
  };

  const handleCornerResize = (index: number, e: any) => {
    const newPoints = [...node.points];
    const centerX =
      node.points.reduce((sum, p) => sum + p[0], 0) / node.points.length;
    const centerY =
      node.points.reduce((sum, p) => sum + p[1], 0) / node.points.length;

    // Calcular la distancia original desde el centro
    const originalDistance = Math.sqrt(
      Math.pow(node.points[index][0] - centerX, 2) +
        Math.pow(node.points[index][1] - centerY, 2)
    );

    // Calcular la nueva distancia
    const newDistance = Math.sqrt(
      Math.pow(e.target.x() - centerX, 2) + Math.pow(e.target.y() - centerY, 2)
    );

    // Factor de escala
    const scale = newDistance / originalDistance;

    // Aplicar escala a todos los puntos manteniendo la forma
    newPoints.forEach((point, i) => {
      const dx = point[0] - centerX;
      const dy = point[1] - centerY;
      newPoints[i] = [centerX + dx * scale, centerY + dy * scale];
    });

    // Actualizar la lista completa de nodos
    const newListPoints = [...listPoints];
    newListPoints[shapeIndex] = {
      ...node,
      points: newPoints,
    };
    setListPoints(newListPoints);
  };

  const handleDoubleClick = () => {
    setSetDoubleClick(!doubleClick);
  };

  const getPolygonBounds = (
    points: [number, number][]
  ): {
    left: number;
    right: number;
    top: number;
    bottom: number;
  } => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);

    return {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
    };
  };

  const handleDragGroup = (e: any) => {
    if (e.evt.ctrlKey) {
      setGuides({ x: [], y: [] });
      return;
    }

    const dragX = e.target.x();
    const dragY = e.target.y();
    const SNAP_THRESHOLD = 5;

    let snapX = dragX;
    let snapY = dragY;

    let guideX: number[] = [];
    let guideY: number[] = [];

    // Obtener puntos del nodo que estás moviendo, con offset aplicado (posición actual del grupo)
    const movedPoints = node.points.map(
      ([x, y]) => [x + dragX, y + dragY] as [number, number]
    );
    const movedBounds = getPolygonBounds(movedPoints);

    listPoints.forEach((other) => {
      if (other.id === node.id) return;

      const otherBounds = getPolygonBounds(other.points as any);

      // Comparar cada par de lados
      const snapPairs = [
        [movedBounds.left, otherBounds.left, "x"],
        [movedBounds.right, otherBounds.right, "x"],
        [movedBounds.left, otherBounds.right, "x"],
        [movedBounds.right, otherBounds.left, "x"],
        [movedBounds.top, otherBounds.top, "y"],
        [movedBounds.bottom, otherBounds.bottom, "y"],
        [movedBounds.top, otherBounds.bottom, "y"],
        [movedBounds.bottom, otherBounds.top, "y"],
      ];

      for (const [a, b, axis] of snapPairs) {
        if (Math.abs(a - b) < SNAP_THRESHOLD) {
          if (axis === "x") {
            const dx = b - a;
            snapX += dx;
            guideX.push(b);
          } else {
            const dy = b - a;
            snapY += dy;
            guideY.push(b);
          }
        }
      }
    });

    // Dibujar líneas guía
    setGuides({ x: guideX, y: guideY });

    // Aplicar snapping
    if (guideX.length > 0 || guideY.length > 0) {
      e.target.position({ x: snapX, y: snapY });
    }
  };
  const handleDragEnd = () => {
    setGuides({ x: [], y: [] });
  };
  return {
    handleDragGroup,
    handleDragEnd,
    handleDoubleClick,
    handleShapeClick,
    doubleClick,
    handleCornerResize,
    handleDragMove,
    insertMidPoint,
  };
};

export default useShape;
