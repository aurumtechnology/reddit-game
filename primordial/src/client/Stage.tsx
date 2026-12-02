import { useMemo, type ReactNode } from 'react';
import { makeScene, SCENE_H, SCENE_W, sceneToPaths } from '../shared/scene';

interface Props {
  /** Environment id whose pixel scene is drawn behind the content. */
  envId: string;
  small?: boolean;
  children: ReactNode;
}

/** The framed window where creatures stand, with the pixel backdrop of the night's environment. */
export function Stage({ envId, small = false, children }: Props) {
  const paths = useMemo(() => sceneToPaths(makeScene(envId)), [envId]);
  return (
    <div className={`creature-stage ${small ? 'small' : ''}`}>
      <svg className="scene" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
        {Object.entries(paths).map(([color, d]) => (
          <path key={color} d={d} fill={color} />
        ))}
      </svg>
      <div className="stage-content">{children}</div>
    </div>
  );
}
