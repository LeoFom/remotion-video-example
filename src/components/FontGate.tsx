import React, {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import {loadProjectFonts} from '../fonts';

export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading Lume fonts'));

  useEffect(() => {
    loadProjectFonts().then(() => {
      setReady(true);
      continueRender(handle);
    }).catch(cancelRender);
  }, [handle]);

  return ready ? <>{children}</> : null;
};
