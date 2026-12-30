import { createContext } from 'react';

export type GraphicsMode = '3d' | '2d';

export const GraphicsModeContext = createContext<GraphicsMode>('3d');
