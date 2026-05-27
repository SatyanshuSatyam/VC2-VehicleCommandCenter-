import { createContext, useContext, useState, useCallback } from 'react';
import { vehicleService } from '../services/vehicleService';
import { driverService }  from '../services/driverService';

const Ctx = createContext(null);
export const FleetProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers,  setDrivers]  = useState([]);
  const refreshVehicles = useCallback(async () => { const r = await vehicleService.getAll(); setVehicles(r.data.data); }, []);
  const refreshDrivers  = useCallback(async () => { const r = await driverService.getAll();  setDrivers(r.data.data);  }, []);
  return <Ctx.Provider value={{ vehicles, drivers, refreshVehicles, refreshDrivers }}>{children}</Ctx.Provider>;
};
export const useFleet = () => useContext(Ctx);
