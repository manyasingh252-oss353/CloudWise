import { createContext, useContext, useState } from 'react';
import { SCALE_DEFAULTS } from '../utils/autoScaling.js';
import { variantToCost, variantToScale } from '../utils/personalVariant.js';

export const COST_DEFAULTS = { vms: 2, vmSize: 'medium', hoursPerDay: 8, daysPerMonth: 30, storageGB: 100, database: 'basic', bandwidthGB: 100, support: 'basic' };
const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [serviceAnswers, setServiceAnswers] = useState({});
  const [deployAnswers, setDeployAnswers] = useState({});
  const [cost, setCost] = useState(COST_DEFAULTS);
  const [scale, setScale] = useState(SCALE_DEFAULTS);
  const [variant, setVariantRaw] = useState(null);
  // Applying a variant auto-populates the calculator and the simulator.
  const applyVariant = (v) => {
    setVariantRaw(v);
    if (v) { setCost((c) => ({ ...c, ...variantToCost(v.values) })); setScale((s) => ({ ...s, ...variantToScale(v.values) })); }
  };
  return <Ctx.Provider value={{ serviceAnswers, setServiceAnswers, deployAnswers, setDeployAnswers, cost, setCost, scale, setScale, variant, applyVariant }}>{children}</Ctx.Provider>;
}
export const useApp = () => useContext(Ctx);
