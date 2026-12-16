export type Vec3 = { x: number; y: number; z: number };

export type Camera = {
  /** Radians. Yaw carries most of the spatial reading. */
  rotY: number;
  rotX: number;
  /** Eye distance. Larger flattens the perspective. */
  dist: number;
  /** Object-space units mapped to half the smaller viewport axis. */
  zoom: number;
};
